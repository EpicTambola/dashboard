import { Router } from 'express';
import { z } from 'zod';
import { ROLES } from '../../config/constants.js';
import { can } from '../../middleware/auth.js';
import { body, checkId, email, fullName, password, phone } from '../../middleware/validate.js';
import { assertCanManage } from '../../utils/access.js';
import { HttpError, notFound } from '../../utils/httpError.js';
import { notify } from '../email/notify.js';
import { User, hashPassword } from './user.model.js';

export const userRoutes = Router();
userRoutes.param('id', checkId);
userRoutes.use(can('users:manage'));

const createSchema = z.object({
  fullName, email, password, role: z.enum(ROLES), phone: phone.default(''), sendEmail: z.boolean().default(false),
});
const updateSchema = z.object({
  fullName, email, password, role: z.enum(ROLES), phone, active: z.boolean(),
}).partial();

userRoutes.get('/', async (req, res) => {
  res.json(await User.find().sort({ createdAt: -1 }));
});

userRoutes.post('/', body(createSchema), async (req, res) => {
  const { password: plain, sendEmail, ...data } = req.body;
  assertCanManage(req.user, data.role);
  const user = await User.create({ ...data, passwordHash: await hashPassword(plain) });
  const emailSent = sendEmail ? await notify('onboarding', { user, password: plain }) : null;
  res.status(201).json({ ...user.toJSON(), emailSent });
});

userRoutes.patch('/:id', body(updateSchema), async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw notFound('User');

  const { password: plain, ...data } = req.body;
  const isSelf = user.id === req.user.id;
  if (!isSelf) assertCanManage(req.user, user.role);
  if (data.role && data.role !== user.role) assertCanManage(req.user, data.role);
  const roleChanged = data.role && data.role !== user.role;
  if (isSelf && (roleChanged || data.active === false || plain)) {
    throw new HttpError(400, 'Use the profile page for your password. You cannot change your own role or access.');
  }

  user.set(data);
  if (plain) user.passwordHash = await hashPassword(plain);
  if (plain || roleChanged || data.active === false) user.sessionVersion += 1;
  await user.save();
  res.json(user);
});
