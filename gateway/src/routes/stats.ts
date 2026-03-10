import { Router, Request, Response } from 'express';
import pool from '../services/db';
import { authToken } from '../middleware/auth';

const router = Router();

// Protect all stats routes
router.use(authToken);

// Latest 20 signals
router.get('/signals', async (_req: Request, res: Response) => {
  const result = await pool.query(
    `SELECT id, ip, verdict, score, action, flags, user_agent, created_at
     FROM signals ORDER BY created_at DESC LIMIT 20`
  );
  res.json(result.rows);
});

// Action breakdown counts
router.get('/actions', async (_req: Request, res: Response) => {
  const result = await pool.query(
    `SELECT action, COUNT(*) as count FROM signals GROUP BY action`
  );
  res.json(result.rows);
});

// Score distribution buckets
router.get('/scores', async (_req: Request, res: Response) => {
  const result = await pool.query(
    `SELECT
       CASE
         WHEN score = 0        THEN '0'
         WHEN score <= 25      THEN '1-25'
         WHEN score <= 50      THEN '26-50'
         WHEN score <= 75      THEN '51-75'
         ELSE '76-100'
       END as bucket,
       COUNT(*) as count
     FROM signals GROUP BY bucket ORDER BY bucket`
  );
  res.json(result.rows);
});

// Top flagged IPs
router.get('/top-ips', async (_req: Request, res: Response) => {
  const result = await pool.query(
    `SELECT ip, COUNT(*) as hits,
            MAX(score) as max_score,
            SUM(CASE WHEN action='block' THEN 1 ELSE 0 END) as blocks
     FROM signals GROUP BY ip ORDER BY hits DESC LIMIT 10`
  );
  res.json(result.rows);
});

export default router;
