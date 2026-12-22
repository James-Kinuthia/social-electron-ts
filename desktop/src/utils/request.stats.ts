import type { Listener, RequestLogEntry, RequestStatsState, StatsSnapshot } from "../types";


let total = 0;
let successful = 0;
let failed = 0
const latency_history: number[] = [];
const MAX_LOG = 50;
const request_log: RequestLogEntry[] = [];
const listeners = new Set<Listener>();
let cached_state: RequestStatsState = {
    stats: {
        total: 0,
        successful: 0,
        failed: 0,
        average_latency: 0,
        latest_latency: null
    },
    log: []
};

function getSnapshot(): StatsSnapshot {
    const avg: number = latency_history.length ? latency_history.reduce((a, b) => a + b, 0) / latency_history.length : 0;
    return {
        total,
        successful,
        failed,
        average_latency: Math.round(avg),
        latest_latency: latency_history.at(-1) ?? null
    };
}

function syncState() {
    cached_state = {
        stats: getSnapshot(),
        log: [...request_log]
    };
}

function getState(): RequestStatsState {
    return cached_state;
}

function notify() {
    syncState()
    listeners.forEach((listener) => listener());
}

export const request_stats = {
    record(latencyMs: number, ok: boolean, method: string, url: string) {
        total++;
        if (ok) successful++;
        else failed++;

        latency_history.push(latencyMs);
        if (latency_history.length > 50) latency_history.shift();

        request_log.unshift({
            method,
            url,
            latencyMs,
            ok,
            timestamp: new Date().toLocaleDateString()
        });
        if (request_log.length > MAX_LOG) request_log.pop();

        notify();
    },

    getLog(): RequestLogEntry[] {
        return [...request_log]
    },

    subscribe(listener: Listener): () => void {
        listeners.add(listener);
        return () => listeners.delete(listener);
    },

    getSnapshot,
    getState,

    reset() {
        total = 0;
        successful = 0;
        failed = 0;
        latency_history.length = 0;
        request_log.length = 0;
        notify()
    }
};