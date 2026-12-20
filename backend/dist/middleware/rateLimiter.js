/**
 * Encapsulates an in-memory fixed-window rate limiter per client IP.
 */
export class RateLimiter {
    #windowMs;
    #maxRequests;
    #buckets = new Map();
    constructor(windowMs = 60_000, maxRequests = 120) {
        this.#windowMs = windowMs;
        this.#maxRequests = maxRequests;
    }
    middleware = (req, res, next) => {
        const key = req.ip || 'unknown';
        const now = Date.now();
        const existing = this.#buckets.get(key);
        if (!existing || now > existing.resetAt) {
            this.#buckets.set(key, { count: 1, resetAt: now + this.#windowMs });
            next();
            return;
        }
        if (existing.count >= this.#maxRequests) {
            res.status(429).json({
                error: {
                    code: 'RATE_LIMITED',
                    message: 'Too many requests. Please pause for a moment and try again.',
                },
            });
            return;
        }
        existing.count += 1;
        next();
    };
}
