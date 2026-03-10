import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import signalRouter from './routes/signal';
import statsRouter from './routes/stats';
import { initDB } from './services/db';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api', signalRouter);
app.use('/api/stats', statsRouter);

async function start() {
  await initDB();
  app.listen(PORT, () => {
    console.log(`Gateway running on port ${PORT}`);
  });
}

start();

export default app;
