const buckets = new Map();
/**
 * Sliding-window in-memory rate limiter (mirrors Redis sorted-set rate limiter for production).
 */
export function rateLimit(options) {
    return (req, res, next) => {
        const identity = req.user?.id || req.ip || 'anonymous';
        const key = `${options.keyPrefix}:${identity}`;
        const now = Date.now();
        const cutoff = now - options.windowMs;
        const bucket = buckets.get(key) || { timestamps: [] };
        bucket.timestamps = bucket.timestamps.filter((ts) => ts > cutoff);
        if (bucket.timestamps.length >= options.maxRequests) {
            const retryAfterSec = Math.ceil((bucket.timestamps[0] + options.windowMs - now) / 1000);
            res.setHeader('Retry-After', String(Math.max(1, retryAfterSec)));
            res.setHeader('X-RateLimit-Limit', String(options.maxRequests));
            res.setHeader('X-RateLimit-Remaining', '0');
            res.status(429).json({
                error: 'Too many requests. Please wait a moment before trying again.',
                retry_after_seconds: Math.max(1, retryAfterSec),
            });
            return;
        }
        bucket.timestamps.push(now);
        buckets.set(key, bucket);
        res.setHeader('X-RateLimit-Limit', String(options.maxRequests));
        res.setHeader('X-RateLimit-Remaining', String(options.maxRequests - bucket.timestamps.length));
        next();
    };
}
