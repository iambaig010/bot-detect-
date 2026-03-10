import { Request, Response, NextFunction } from 'express';
import redis from '../services/redis';

const WINDOW_SECONDS = 60;
const MAX_REQUESTS = 30;

export async function rateLimiter(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const ip =
    (req.headers['x-forwarded-for'] as string) ||
    req.socket.remoteAddress ||
    'unknown';

  const key = `rate:${ip}`;

  const current = await redis.incr(key);

  if (current === 1) {
    await redis.expire(key, WINDOW_SECONDS);
  }

  if (current > MAX_REQUESTS) {
    console.warn(`[RateLimit] BLOCKED ip=${ip} count=${current}`);
    res.status(429).json({
      error: 'Too many requests',
      action: 'block',
      retryAfter: WINDOW_SECONDS,
    });
    return;
  }

  next();
}
