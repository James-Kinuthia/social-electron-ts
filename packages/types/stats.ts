export type StatsSnapshot = {
    total: number;
    successful: number;
    failed: number;
    average_latency: number; // rolling avg last 50 requests
    latest_latency: number | null;
};

export type RequestLogEntry = {
    method: string;
    url: string;
    timestamp: string;
    latencyMs: number;
    ok: boolean;
};

export type RequestStatsState = {
    stats: StatsSnapshot;
    log: RequestLogEntry[];
};

export type Listener = () => void;