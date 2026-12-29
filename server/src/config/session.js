import session from 'express-session';
import MongoStore from 'connect-mongo';
import mongoose from 'mongoose';
import { env, isProd } from './env.js';

export const SESSION_COOKIE = isProd ? 'sid' : 'sid_dev';
export const cookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? 'none' : 'lax',
  domain: isProd ? '.epictambola.com' : undefined,
  path: '/',
};

const MAX_AGE_MS = 8 * 60 * 60_000;

export const sessionMiddleware = () =>
  session({
    name: SESSION_COOKIE,
    secret: env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    rolling: true,
    store: MongoStore.create({ client: mongoose.connection.getClient(), ttl: MAX_AGE_MS / 1000 }),
    cookie: { ...cookieOptions, maxAge: MAX_AGE_MS },
  });
