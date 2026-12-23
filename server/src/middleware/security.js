import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { env, isProd } from '../config/env.js';
import { HttpError } from '../utils/httpError.js';

const endpoint = new URL(env.AWS_ENDPOINT_URL_S3);
const storage = [endpoint.origin, `${endpoint.protocol}//${env.BUCKET_NAME}.${endpoint.host}`];

export const headers = helmet({
  contentSecurityPolicy: {
    directives: {
      connectSrc: ["'self'", ...storage],
      mediaSrc: ["'self'", ...storage],
      imgSrc: ["'self'", 'data:', ...storage],
      upgradeInsecureRequests: isProd ? [] : null,
    },
  },
});

export const apiLimiter = rateLimit({ windowMs: 60_000, limit: 300 });
export const loginLimiter = rateLimit({
  windowMs: 15 * 60_000,
  limit: 10,
  skipSuccessfulRequests: true,
  message: { message: 'Too many attempts, try again later' },
});

// CSRF guard: other sites cannot send a custom header without CORS, which we never allow.
export function csrfGuard(req, res, next) {
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && req.get('X-Requested-With') !== 'portal') {
    throw new HttpError(403, 'Request blocked');
  }
  next();
}
