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

function parseAllowedOrigins(rawOrigin) {
  if (!rawOrigin) {
    return [];
  }
  return rawOrigin
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, '').toLowerCase())
    .filter(Boolean);
}

function createCorsOptions(allowedOrigins) {
  return {
    origin(origin, callback) {
      if (!origin) {
        console.log('Allowed CORS origin: <none/same-origin>');
        return callback(null, true);
      }
      const normalizedOrigin = origin.replace(/\/+$/, '').toLowerCase();
      if (allowedOrigins.includes(normalizedOrigin)) {
        console.log('Allowed CORS origin:', origin);
        return callback(null, true);
      }
      console.warn('Blocked CORS origin:', origin, '| allowed:', allowedOrigins);
      return callback(null, false);
    },
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-Requested-With'],
    credentials: true,
    optionsSuccessStatus: 204,
  };
}

export function createApp() {
  const app = express();
  const allowedOrigins = parseAllowedOrigins(env.CORS_ORIGIN);
  console.log('CORS allowed origins:', allowedOrigins);
  const corsOptions = createCorsOptions(allowedOrigins);

  app.set('trust proxy', env.TRUST_PROXY);
  app.use(cors(corsOptions));
  app.options('/{*path}', cors(corsOptions));
  app.use((req, res, next) => {
    res.setHeader('Vary', 'Origin');
    next();
  });
  app.use(headers);

  app.get('/healthz', (req, res) =>
    res.sendStatus(mongoose.connection.readyState === 1 ? 200 : 503)
  );

  const api = express.Router();
  api.use(apiLimiter, express.json({ limit: '50kb' }), csrfGuard, sessionMiddleware());
  api.use('/auth', authRoutes);
  api.use(requireAuth);
  api.use('/users', userRoutes);
  api.use('/certificates', certificateRoutes);
  api.use('/tasks', taskRoutes);
  api.use('/tests', testAdminRoutes);
  api.use('/my-tests', testerRoutes);
  api.use('/email', emailRoutes);
  api.use('/stats', statsRoutes);
  api.use(() => {
    throw notFound('Route');
  });
  app.use('/api', api);

  const dist = path.resolve(import.meta.dirname, '../../client/dist');
  if (existsSync(dist)) {
    app.use(express.static(dist));
    app.get('/{*path}', (req, res) => res.sendFile(path.join(dist, 'index.html')));
  }

  app.use(errorHandler);
  return app;
}
