import { existsSync } from 'node:fs';
import path from 'node:path';
import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import { env } from './config/env.js';
import { sessionMiddleware } from './config/session.js';
import { requireAuth } from './middleware/auth.js';
import { errorHandler } from './middleware/error.js';
import { apiLimiter, csrfGuard, headers } from './middleware/security.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { certificateRoutes } from './modules/certificates/certificate.routes.js';
import { emailRoutes } from './modules/email/email.routes.js';
import { statsRoutes } from './modules/stats/stats.routes.js';
import { taskRoutes } from './modules/tasks/task.routes.js';
import { testAdminRoutes } from './modules/tests/admin.routes.js';
import { testerRoutes } from './modules/tests/tester.routes.js';
import { userRoutes } from './modules/users/user.routes.js';
import { notFound } from './utils/httpError.js';
export function createApp() {

  const app = express();
  app.use(cors({
    origin: env.CORS_ORIGIN,
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'X-Requested-With'],
    credentials: true,
  }));
  app.set('trust proxy', env.TRUST_PROXY);
  app.use(headers);
  app.get('/healthz', (req, res) => res.sendStatus(mongoose.connection.readyState === 1 ? 200 : 503));

  const api = express.Router();
  api.use(apiLimiter, express.json({ limit: '50kb' }), csrfGuard, sessionMiddleware());
  api.use('/auth', authRoutes);
  // Everything below needs a logged-in user. Add new modules here.
  api.use(requireAuth);
  api.use('/users', userRoutes);
  api.use('/certificates', certificateRoutes);
  api.use('/tasks', taskRoutes);
  api.use('/tests', testAdminRoutes);
  api.use('/my-tests', testerRoutes);
  api.use('/email', emailRoutes);
  api.use('/stats', statsRoutes);
  api.use(() => { throw notFound('Route'); });
  app.use('/api', api);

  // In production the built React app is served from the same origin.
  const dist = path.resolve(import.meta.dirname, '../../client/dist');
  if (existsSync(dist)) {
    app.use(express.static(dist));
    app.get('/{*path}', (req, res) => res.sendFile(path.join(dist, 'index.html')));
  }

  app.use(errorHandler);
  return app;
}
