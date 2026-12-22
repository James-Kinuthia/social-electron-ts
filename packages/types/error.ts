export interface PgError extends Error {
    code: string;
    detail?: string;
};

export interface ApiError {
    success: false;
    message: string;
    error: string;
};