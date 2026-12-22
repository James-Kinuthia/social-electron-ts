import { fromNodeHeaders } from 'better-auth/node';
import { auth, type Session } from '../lib/auth.ts'
import { ApiError } from '../utils/api_error.ts';
import type { Request, Response, NextFunction } from 'express';

export async function authMiddleware(req: Request, _res: Response, next: NextFunction) {
    try {
        const result = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
        if (!result) throw new ApiError("Cannot proceed to session. Reauthenticate to continue", 401);

        req.user = result.user;
        req.session = result.session;

        next();
    } catch (error) {
        next(error);
    }
}