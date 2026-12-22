export class ApiError extends Error {
    status_code: number;
    is_operational: boolean;

    constructor(message: string, status_code: number) {
        super(message);
        this.status_code = status_code;
        this.is_operational = true;
        Error.captureStackTrace(this, this.constructor);
    }
};

