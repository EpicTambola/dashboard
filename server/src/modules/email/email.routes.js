import { randomBytes } from 'node:crypto';
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { can } from '../../middleware/auth.js';
import { body, email, objectId } from '../../middleware/validate.js';
import { canManageRole } from '../../utils/access.js';
import { HttpError } from '../../utils/httpError.js';
import { Certificate } from '../certificates/certificate.model.js';
import { pendingTesterIds } from '../tests/pending.js';
import { User, hashPassword } from '../users/user.model.js';
import { BATCH_SIZE, assertEmailReady, defaultSender, listSenders, sendBatch } from './brevo.js';
import { TEMPLATES, buildMessage } from './templates.js';

export const emailRoutes = Router();
emailRoutes.use(can('email:send'));

const content = z.object({
  template: z.enum(Object.keys(TEMPLATES)),
  subject: z.string().trim().max(150).default(''),
  message: z.string().trim().max(10_000).default(''),
});
// "approval" is sent automatically when a day is approved, so it can only be previewed.
const sendSchema = content.extend({
  template: z.enum(Object.keys(TEMPLATES).filter((t) => t !== 'approval')),
  userIds: z.array(objectId).min(1, 'Choose at least one person').max(BATCH_SIZE),
  fromEmail: email,
  fromName: z.string().trim().min(1, 'required').max(70),
});

/** Onboarding sets a new password, so it follows the same rule as editing an account. */
const canReset = (actor, user) => user.id !== actor.id && canManageRole(actor, user.role);

async function certificatesByUser(userIds) {
  const all = await Certificate.find({ user: { $in: userIds } }).sort({ createdAt: -1 });
  const latest = new Map();
  for (const c of all) if (!latest.has(String(c.user))) latest.set(String(c.user), c);
  return latest;
}

emailRoutes.get('/recipients', async (req, res) => {
  const users = await User.find({ active: true }).sort({ fullName: 1 });
  const [pending, certificates] = await Promise.all([pendingTesterIds(), certificatesByUser(users.map((u) => u._id))]);
  res.json(users.map((u) => ({
    id: u.id,
    fullName: u.fullName,
    email: u.email,
    role: u.role,
    pendingToday: pending.has(u.id),
    hasCertificate: certificates.has(u.id),
    canReset: canReset(req.user, u),
  })));
});

emailRoutes.get('/senders', async (req, res) => {
  res.json({ default: defaultSender(), senders: await listSenders() });
});

emailRoutes.post('/preview', body(content), (req, res) => {
  const { template, subject, message } = req.body;
  res.json(buildMessage(template, {
    user: { fullName: 'Sample Name', email: 'sample@example.com' },
    password: 'temporary-password',
    certificate: { title: 'Sample certificate' },
    day: 3,
    remaining: 11,
    testTitle: 'Sample test',
    subject: subject || 'Your subject',
    message: message || 'Your message appears here.',
  }));
});

const sendLimiter = rateLimit({ windowMs: 60_000, limit: 10, message: { message: 'Wait a minute before sending again' } });

emailRoutes.post('/send', sendLimiter, body(sendSchema), async (req, res) => {
  const { template, subject, message, userIds, fromEmail, fromName } = req.body;
  const sender = { email: fromEmail, name: fromName };
  if (template === 'custom' && (!subject || !message)) throw new HttpError(400, 'Subject and message are required');
  assertEmailReady(sender);

  let users = await User.find({ _id: { $in: userIds }, active: true });
  const certificates = template === 'certificate' ? await certificatesByUser(userIds) : null;
  if (template === 'onboarding') users = users.filter((u) => canReset(req.user, u));
  if (template === 'reminder') users = users.filter((u) => u.role === 'tester');
  if (certificates) users = users.filter((u) => certificates.has(u.id));
  if (!users.length) throw new HttpError(400, 'None of the selected people can receive this email');

  const passwords = new Map(
    template === 'onboarding' ? users.map((u) => [u.id, randomBytes(9).toString('base64url')]) : [],
  );
  const messages = users.map((user) => buildMessage(template, {
    user, subject, message, password: passwords.get(user.id), certificate: certificates?.get(user.id),
  }));
  await sendBatch(messages, sender);

  // Passwords change only after the email service has accepted the messages.
  for (const user of users) {
    if (!passwords.has(user.id)) continue;
    user.passwordHash = await hashPassword(passwords.get(user.id));
    user.sessionVersion += 1;
    await user.save();
  }

  res.json({ sent: users.length, skipped: new Set(userIds).size - users.length });
});
