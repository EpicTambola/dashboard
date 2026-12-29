import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { MAX_IMAGE_BYTES, MAX_SCREENSHOTS } from '../../config/constants.js';
import { inspectObject, moveObject, removeObject, signUpload } from '../../config/s3.js';
import { can } from '../../middleware/auth.js';
import { body, checkId } from '../../middleware/validate.js';
import { dateString, dayNumber } from '../../utils/dates.js';
import { HttpError, notFound } from '../../utils/httpError.js';
import { IMAGE_TYPES, detectImage } from '../certificates/image.js';
import { Assignment, Submission } from './test.models.js';
import { buildTimeline, phase } from './timeline.js';

export const testerRoutes = Router();
testerRoutes.param('id', checkId);
testerRoutes.use(can('tests:submit'));

// Lets an upload started just before midnight still be submitted.
const GRACE_MS = 30 * 60_000;

async function findAssignment(req) {
  const assignment = await Assignment.findOne({ _id: req.params.id, tester: req.user._id }).populate('test');
  if (!assignment?.test) throw notFound('Test');
  return assignment;
}

const isOpenDay = (a, day) => day >= 1 && day <= a.test.totalDays;

/** Tests are listed only during their consecutive days. */
testerRoutes.get('/', async (req, res) => {
  const assignments = await Assignment.find({ tester: req.user._id }).populate('test');
  const active = assignments.filter((a) => a.test && phase(a, a.test.totalDays) === 'active');
  const submissions = await Submission.find({ assignment: { $in: active.map((a) => a._id) } });

  res.json(active.map((a) => {
    const days = buildTimeline(a, a.test.totalDays, submissions.filter((s) => s.assignment.equals(a._id)));
    const { title, description, type, totalDays } = a.test;
    const today = dayNumber(a.startDate);
    return { id: a.id, title, description, type, totalDays, today, submittedToday: days[today - 1].status === 'submitted', days };
  }));
});

const TYPES = { ...IMAGE_TYPES, 'image/webp': 'webp' };
const isWebp = (b) => b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP';

const uploadSchema = z.object({
  contentType: z.enum(Object.keys(TYPES), 'Only PNG, JPEG or WebP images'),
  size: z.number().int().positive().max(MAX_IMAGE_BYTES, 'Each image must be 5 MB or smaller'),
});

testerRoutes.post('/:id/upload-url', body(uploadSchema), async (req, res) => {
  const assignment = await findAssignment(req);
  const day = dayNumber(assignment.startDate);
  if (!isOpenDay(assignment, day)) throw new HttpError(400, 'This test is not open today');
  if (await Submission.exists({ assignment: assignment._id, day })) throw new HttpError(409, 'Already submitted for today');

  const key = `pending/${assignment.id}/${req.user.id}-day${day}-${randomUUID()}.${TYPES[req.body.contentType]}`;
  res.json({ key, url: await signUpload(key, req.body.size, req.body.contentType) });
});

const submitSchema = z.object({
  keys: z.array(z.string().max(200)).min(1, 'Add a screenshot').max(MAX_SCREENSHOTS),
  rating: z.number().int().min(1, 'Choose a rating').max(5),
  bug: z.string().trim().max(5000).default(''),
});

testerRoutes.post('/:id/submissions', body(submitSchema), async (req, res) => {
  const assignment = await findAssignment(req);
  const { keys, rating, bug } = req.body;

  // Every key must be one we issued to this tester for this assignment and day.
  const prefix = `pending/${assignment.id}/${req.user.id}-day`;
  const day = keys[0].startsWith(prefix) ? Number.parseInt(keys[0].slice(prefix.length), 10) : NaN;
  const allowed = [new Date(), new Date(Date.now() - GRACE_MS)].map((at) => dayNumber(assignment.startDate, dateString(at)));
  const valid = keys.every((k) => k.startsWith(`${prefix}${day}-`) && !k.includes('..'));
  if (!valid || !allowed.includes(day) || !isOpenDay(assignment, day)) throw new HttpError(400, 'Upload expired, please upload again');

  for (const key of keys) {
    const found = await inspectObject(key);
    if (!found) throw new HttpError(400, 'Screenshot upload not found');
    if (found.size > MAX_IMAGE_BYTES || !(detectImage(found.start) || isWebp(found.start))) {
      await removeObject(key);
      throw new HttpError(400, 'Only PNG, JPEG or WebP images up to 5 MB are accepted');
    }
  }

  const images = keys.map((k, i) => `screenshots/${assignment.id}/day${day}-${req.user.id}-${i + 1}.${k.split('.').pop()}`);
  // Insert first: the unique index stops a double submit from overwriting files.
  const submission = await Submission.create({
    assignment: assignment._id, tester: req.user._id, day, date: dateString(), rating, bug, images,
  });
  try {
    for (const [i, key] of keys.entries()) await moveObject(key, images[i]);
  } catch (err) {
    await submission.deleteOne();
    throw err;
  }
  res.status(201).json({ day });
});
