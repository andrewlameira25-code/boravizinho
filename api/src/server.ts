import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { UPLOADS_DIR } from './middlewares/upload.js';
import { authRouter } from './routes/auth.js';
import { postsRouter } from './routes/posts.js';
import { usersRouter } from './routes/users.js';
import { adminRouter } from './routes/admin.js';
import { pushRouter } from './routes/push.js';
import { guestRouter } from './routes/guest.js';
import { sendError } from './utils/errors.js';

export const app = express();

app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || env.corsOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error('Origem não autorizada pelo CORS.'));
    },
    credentials: true,
  }),
);

app.use(express.json({ limit: '1mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'boravizinho-api', timezone: 'America/Belem' });
});

app.use('/api/auth', authRouter);
app.use('/api/posts', postsRouter);
app.use('/api/users', usersRouter);
app.use('/api/admin', adminRouter);
app.use('/api/push', pushRouter);
app.use('/api/guest', guestRouter);

app.use((_req, res) => {
  sendError(res, 404, 'ROUTE_NOT_FOUND', 'Rota não encontrada.');
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  process.stderr.write(`[API_ERROR] ${err.message}\n`);
  const message = env.isProd ? 'Erro interno no servidor.' : err.message || 'Erro interno no servidor.';
  sendError(res, 500, 'INTERNAL_ERROR', message);
});

async function start() {
  await connectDB();
  app.listen(env.port, () => {
    process.stdout.write(`Bora Vizinho API rodando na porta ${env.port}\n`);
  });
}

if (process.env.NODE_ENV !== 'test') {
  start().catch((err) => {
    process.stderr.write(`Falha ao iniciar API: ${String(err)}\n`);
    process.exit(1);
  });
}
