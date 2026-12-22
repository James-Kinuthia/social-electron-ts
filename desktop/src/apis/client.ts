import type { ApiResponse } from '../types';
import { auth_events } from '../utils/auth.events';
import { request_stats } from '../utils/request.stats';

export const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';

async function request<T>(method: string, route: string, data?: unknown): Promise<T> {
    const url = `${BASE_URL}${route}`;
    const is_form = data instanceof FormData;
    const start = Date.now();
    let res: Response;

    try {
        res = await fetch(url, {
            method,
            credentials: 'include',
            headers: data === undefined || is_form ? {} : { 'Content-Type': "application/json" },
            body: data === undefined ? undefined : is_form ? data : JSON.stringify(data)
        });
    } catch (error) {
        request_stats.record(Date.now() - start, false, method, url);
        throw error;
    }

    request_stats.record(Date.now() - start, res.ok, method, url);

    if (res.status === 401) {
        auth_events.emit();
        throw new Error("Your session has expired. Please reauthenticate");
    }

    const json = (await res.json().catch(() => null)) as ApiResponse<T> | null;
    if (!json) throw new Error(`Server error: ${res.status} ${res.statusText}`);
    if (!json.success) throw new Error(json.message);

    return json.data;
}

export const client = {
    get: <T>(route: string) => request<T>('GET', route),
    post: <T>(route: string, data?: unknown) => request<T>('POST', route, data),
    put: <T>(route: string, data?: unknown) => request<T>('PUT', route, data),
    patch: <T>(route: string, data?: unknown) => request<T>('PATCH', route, data),
    delete: <T>(route: string, data?: unknown) => request<T>('DELETE', route, data),
};