import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import { isValidObjectId } from 'mongoose';
import { z } from 'zod';
import { MAX_IMAGE_BYTES, PERMISSIONS } from '../../config/constants.js';
import { inspectObject, moveObject, removeObject, signDownload, signUpload } from '../../config/s3.js';
import { can } from '../../middleware/auth.js';
import { body, checkId, objectId } from '../../middleware/validate.js';
import { HttpError, notFound } from '../../utils/httpError.js';
import { User } from '../users/user.model.js';
import { Certificate } from './certificate.model.js';
import { assertCanManage, canManageRole } from '../../utils/access.js';
import { IMAGE_TYPES, detectImage } from '../../utils/images.js';
import { notify } from '../email/notify.js';

export const certificateRoutes = Router();
certificateRoutes.param('id', checkId);

const manage = can('certificates:manage');
const listFor = (user) => Certificate.find({ user }).sort({ createdAt: -1 });
const pendingPrefix = (userId) => `pending/certificates/${userId}/`;

const CERTIFICATE_TYPES = ['image/png', 'image/jpeg'];

async function findRecipient(actor, id) {
  const user = await User.findById(id);
  if (!user) throw notFound('User');
  assertCanManage(actor, user.role);
  return user;
}

certificateRoutes.get('/mine', async (req, res) => {
  res.json(await listFor(req.user._id));
});

/** Latest certificates for the admin section, optionally for one person. */
certificateRoutes.get('/', manage, async (req, res) => {
  const { userId } = req.query;
  const filter = typeof userId === 'string' && isValidObjectId(userId) ? { user: userId } : {};
  const certificates = await Certificate.find(filter).sort({ createdAt: -1 }).limit(24).populate('user', 'fullName role');
  res.json(certificates.map((c) => ({
    ...c.toJSON(),
    owner: c.user?.fullName,
    canDelete: canManageRole(req.user, c.user?.role),
  })));
});

const uploadSchema = z.object({
  userId: objectId,
  contentType: z.enum(CERTIFICATE_TYPES, 'Only PNG or JPEG images'),
  size: z.number().int().positive().max(MAX_IMAGE_BYTES, 'Image must be 5 MB or smaller'),
});

certificateRoutes.post('/upload-url', manage, body(uploadSchema), async (req, res) => {
  const { userId, contentType, size } = req.body;
  await findRecipient(req.user, userId);
  const key = `${pendingPrefix(userId)}${randomUUID()}.${IMAGE_TYPES[contentType]}`;
  res.json({ key, url: await signUpload(key, size, contentType) });
});

const createSchema = z.object({
  userId: objectId,
  title: z.string().trim().min(1, 'required').max(120),
  key: z.string().max(200),
  sendEmail: z.boolean().default(false),
});

certificateRoutes.post('/', manage, body(createSchema), async (req, res) => {
  const { userId, title, key, sendEmail } = req.body;
  const user = await findRecipient(req.user, userId);
  if (!key.startsWith(pendingPrefix(userId)) || key.includes('..')) throw new HttpError(400, 'Invalid upload');

  const found = await inspectObject(key);
  if (!found) throw new HttpError(400, 'Image upload not found');
  const contentType = detectImage(found.start);
  if (!CERTIFICATE_TYPES.includes(contentType) || found.size > MAX_IMAGE_BYTES) {
    await removeObject(key);
    throw new HttpError(400, 'Only PNG or JPEG images up to 5 MB are accepted');
  }

  const finalKey = `certificates/${userId}/${randomUUID()}.${IMAGE_TYPES[contentType]}`;
  await moveObject(key, finalKey);
  const certificate = await Certificate.create({
    user: userId, title, key: finalKey, contentType, issuedBy: req.user._id,
  });
  const emailSent = sendEmail ? await notify('certificate', { user, certificate }) : null;
  res.status(201).json({ ...certificate.toJSON(), emailSent });
});

/** Short-lived links, for the owner or an admin only. */
certificateRoutes.get('/:id/links', async (req, res) => {
  const isManager = PERMISSIONS['certificates:manage'].includes(req.user.role);
  const certificate = await Certificate.findOne({
    _id: req.params.id, ...(!isManager && { user: req.user._id }),
  });
  if (!certificate) throw notFound('Certificate');

  const { key, title, contentType } = certificate;
  const name = `EpicTambola-${title.replace(/[^\w-]+/g, '-')}.${IMAGE_TYPES[contentType]}`;
  const type = { ResponseContentType: contentType };
  res.json({
    view: await signDownload(key, type),
    download: await signDownload(key, { ...type, ResponseContentDisposition: `attachment; filename="${name}"` }),
  });
});

certificateRoutes.delete('/:id', manage, async (req, res) => {
  const certificate = await Certificate.findById(req.params.id);
  if (!certificate) throw notFound('Certificate');
  const owner = await User.findById(certificate.user);
  if (owner) assertCanManage(req.user, owner.role);
  await removeObject(certificate.key);
  await certificate.deleteOne();
  res.status(204).end();
});
