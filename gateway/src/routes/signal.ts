import { Router, Request, Response } from 'express';
import { scoreSignal } from '../services/scorer';
import { rateLimiter } from '../middleware/rateLimiter';
import pool from '../services/db';

const router = Router();

router.post('/signal', rateLimiter, async (req: Request, res: Response) => {
  const { flags, verdict, token, userAgent, timestamp } = req.body;

  if (!flags || !verdict) {
    res.status(400).json({ error: 'Missing required fields: flags, verdict' });
    return;
  }

  const ip =
    (req.headers['x-forwarded-for'] as string) ||
    req.socket.remoteAddress ||
    'unknown';

  const result = scoreSignal({ flags, verdict, token, userAgent, timestamp, ip });

  // Persist to PostgreSQL
  await pool.query(
    `INSERT INTO signals (ip, verdict, score, action, flags, user_agent)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [result.ip, result.verdict, result.score, result.action, result.flags, userAgent || null]
  );

  console.log(
    `[SIGNAL] ip=${ip} verdict=${verdict} score=${result.score} action=${result.action} flags=${flags.join(',') || 'none'}`
  );

  res.json(result);
});

export default router;
