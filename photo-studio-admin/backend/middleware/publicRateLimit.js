// Small dependency-free limiter for the public booking endpoints. For a
// multi-instance deployment, replace this in-memory store with a shared store.
const attempts = new Map();
let requestCount = 0;
const MAX_TRACKED_CLIENTS = 10000;

function publicRateLimit({ windowMs = 15 * 60 * 1000, max = 30 } = {}) {
  return (req, res, next) => {
    const now = Date.now();
    requestCount += 1;
    if (requestCount % 256 === 0) {
      for (const [client, entry] of attempts) {
        if (entry.resetAt <= now) attempts.delete(client);
      }
    }
    const key = req.ip || req.socket.remoteAddress || 'unknown';
    if (!attempts.has(key) && attempts.size >= MAX_TRACKED_CLIENTS) {
      attempts.delete(attempts.keys().next().value);
    }
    const current = attempts.get(key);

    if (!current || current.resetAt <= now) {
      attempts.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    current.count += 1;
    if (current.count > max) {
      res.set('Retry-After', String(Math.ceil((current.resetAt - now) / 1000)));
      return res.status(429).json({
        success: false,
        message: 'Too many requests. Please try again later.',
      });
    }

    return next();
  };
}

module.exports = publicRateLimit;
