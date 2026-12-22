import type { ApiError } from "./error";

export interface ApiSuccess<T> {
    success: true;
    message: string;
    data: T;
};

export type ApiResponse<T> = ApiSuccess<T> | ApiError;