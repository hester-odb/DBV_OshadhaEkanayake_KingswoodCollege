import { NextFunction, Request, Response } from 'express';
/**
 * Encapsulates an in-memory fixed-window rate limiter per client IP.
 */
export declare class RateLimiter {
    #private;
    constructor(windowMs?: number, maxRequests?: number);
    middleware: (req: Request, res: Response, next: NextFunction) => void;
}
