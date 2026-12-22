import postgres from 'postgres';
import type { PgError } from '../types';

// -> These come directly from PostgreSQl
const TRANSIENT_CODES = new Set(["08006", "08001", "57P03", "ECONNRESET"]);

export function isPgError(error: unknown): error is PgError {
    return error instanceof Error && 'code' in Error;
};

const connection_string: string = process.env.DATABASE_URL as string;

if (!connection_string) throw new Error("Database URL is not set");

/**
 * @note -> Postgres connection instance
 * ssl runs as a requirement for Neon
 * max number of connection pools
 * the idle_timeout represents the time before the connection returns a 500
  */
const sql = postgres(connection_string, {
    ssl: "require",
    max: 10,
    idle_timeout: 20,
    connect_timeout: 30
});

/**
 * @private pinging of the database to avoid Neon sending the database to sleep
 * Implementing the heartbeat
 * @math -> 270,000 milliseconds / 4min 30 sec (Neon sends the idle response on the 5th minute)
  */
const PING_INTERVAL: number = (4 * 60 + 30) * 1000;

setInterval(async () => {
    try {
        await sql`SELECT 1`;
    } catch {
        // Keep a failed heartbeat from producing an unhandled rejection.
        console.error("Database Pinging failed");
    }
}, PING_INTERVAL);

export async function queryWithRetry<T>(fn: () => Promise<T>, retries = 3, delay_in_ms: number = 300): Promise<T> {
    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            // EVery query function will return a dataset of a specified type from the database to avoid mismatched or malformed data
            return await fn();

        } catch (error) {
            // will return either true or false based on whether:
            // database URL is set or the Neon database returns an error from the codes in the constant
            const is_transient: boolean = isPgError(error) && TRANSIENT_CODES.has(error.code);
            // attempts to connect or run queries will stop when the number of attemps is equal to the number of retries
            const is_last_attempt = attempt === retries;

            if (!is_last_attempt || !is_transient) throw error;

            console.warn(`Query failed (attempt ${attempt}/${retries}),retrying in the next ${delay_in_ms}. Sit tight...`)
        }
    };

    throw new Error("queryWithRetry: unreachable");
};

export default sql;