import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { requireAuth } from '../../middleware/auth.js';
import { body, email, fullName, password, phone } from '../../middleware/validate.js';
import { loginLimiter } from '../../middleware/security.js';
import { SESSION_COOKIE, cookieOptions } from '../../config/session.js';
import { HttpError } from '../../utils/httpError.js';
import { User, hashPassword } from '../users/user.model.js';

export const authRoutes = Router();

// Compared against when the email is unknown, so timing does not reveal accounts.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

const loginSchema = z.object({ email, password: z.string().min(1).max(72) });

authRoutes.post('/login', loginLimiter, body(loginSchema), async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select('+passwordHash');
  const matches = await bcrypt.compare(req.body.password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !user.active || !matches) throw new HttpError(401, 'Wrong email or password');

  // New session id on login prevents session fixation.
  await new Promise((done, fail) => req.session.regenerate((e) => (e ? fail(e) : done())));
  req.session.userId = user.id;
  req.session.version = user.sessionVersion;
  res.json(user);
});

authRoutes.post('/logout', async (req, res) => {
  await new Promise((done, fail) => req.session.destroy((e) => (e ? fail(e) : done())));
  res.clearCookie(SESSION_COOKIE, cookieOptions).status(204).end();
});

authRoutes.get('/me', requireAuth, (req, res) => res.json(req.user));

authRoutes.patch('/me', requireAuth, body(z.object({ fullName, phone }).partial()), async (req, res) => {
  res.json(await req.user.set(req.body).save());
});

const passwordSchema = z.object({ currentPassword: z.string().max(72), newPassword: password });

authRoutes.post('/password', requireAuth, loginLimiter, body(passwordSchema), async (req, res) => {
  const user = await User.findById(req.user.id).select('+passwordHash');
  if (!(await bcrypt.compare(req.body.currentPassword, user.passwordHash))) {
    throw new HttpError(400, 'Current password is wrong');
  }
  user.passwordHash = await hashPassword(req.body.newPassword);
  user.sessionVersion += 1; // signs out other devices
  await user.save();
  req.session.version = user.sessionVersion;
  res.status(204).end();
});
