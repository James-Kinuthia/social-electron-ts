import type { Request, Response, NextFunction } from 'express';
import type { ApiSuccess } from '../types';

// Each async function for any controller will autmatically use this format without repeating the same
// monotonous export function (req, res, next) with respective types
type AsyncHandler = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;

export function asyncWrapper(fn: AsyncHandler) {
    return (req: Request, res: Response, next: NextFunction) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
}

/**
 * @example const get_sth = asyncWrapper(async (req, res) => {...do a function});
  */

export async function sendSuccess<T>(res: Response, data: T, status_code: number = 200, message: string = 'success'): Promise<void> {
    const response: ApiSuccess<T> = {
        success: true,
        message,
        data
    };

    res.status(status_code).json(response);
};

/**
 * The sendSuccess will only be sent when we have a 201, 200 or any other successful request
 * @example sendSuccess(res, data, 200, "success");
  */