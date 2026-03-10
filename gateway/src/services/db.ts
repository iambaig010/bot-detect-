import { Pool } from 'pg';

const pool = new Pool({
  host: process.env.POSTGRES_HOST || 'localhost',
  port: parseInt(process.env.POSTGRES_PORT || '5432'),
  user: process.env.POSTGRES_USER || 'atig',
  password: process.env.POSTGRES_PASSWORD || 'atig_secret',
  database: process.env.POSTGRES_DB || 'atig_db',
});

pool.on('connect', () => console.log('[PostgreSQL] Connected'));
pool.on('error', (err) => console.error('[PostgreSQL] Error:', err.message));

export async function initDB(): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS signals (
      id          SERIAL PRIMARY KEY,
      ip          TEXT NOT NULL,
      verdict     TEXT NOT NULL,
      score       INTEGER NOT NULL,
      action      TEXT NOT NULL,
      flags       TEXT[] NOT NULL,
      user_agent  TEXT,
      created_at  TIMESTAMPTZ DEFAULT NOW()
    );
  `);
  console.log('[PostgreSQL] signals table ready');
}

export default pool;
