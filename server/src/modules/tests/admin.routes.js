import { Router } from 'express';
import { z } from 'zod';
import { MAX_TEST_DAYS, TEST_TYPES } from '../../config/constants.js';
import { removeObject, signDownload } from '../../config/s3.js';
import { can } from '../../middleware/auth.js';
import { body, checkId, objectId } from '../../middleware/validate.js';
import { addDays, dateString, dayNumber } from '../../utils/dates.js';
import { HttpError, notFound } from '../../utils/httpError.js';
import { IMAGE_TYPES } from '../../utils/images.js';
import { User } from '../users/user.model.js';
import { sendApprovalEmail } from './approval.js';
import { removeAssignments } from './cleanup.js';
import { Assignment, Submission, Test } from './test.models.js';
import { buildTimeline, phase } from './timeline.js';

export const testAdminRoutes = Router();
testAdminRoutes.param('id', checkId);
testAdminRoutes.use(can('tests:manage'));

const testSchema = z.object({
  title: z.string().trim().min(1, 'required').max(200),
  description: z.string().trim().max(5000).default(''),
  type: z.enum(TEST_TYPES),
  // Accepts the text field value, e.g. "14".
  totalDays: z.coerce.number().int('whole number only').min(1).max(MAX_TEST_DAYS),
});

const assignSchema = z.object({
  testerIds: z.array(objectId).min(1, 'Select at least one tester').max(200),
  startDate: z.iso.date().refine((d) => d >= dateString(), 'cannot be in the past'),
});

async function findTest(id) {
  const test = await Test.findById(id);
  if (!test) throw notFound('Test');
  return test;
}

testAdminRoutes.get('/', async (req, res) => {
  res.json(await Test.find().sort({ createdAt: -1 }));
});

testAdminRoutes.post('/', body(testSchema), async (req, res) => {
  res.status(201).json(await Test.create(req.body));
});

testAdminRoutes.delete('/:id', async (req, res) => {
  const test = await findTest(req.params.id);
  await removeAssignments({ test: test._id });
  await test.deleteOne();
  res.status(204).end();
});

testAdminRoutes.post('/:id/assignments', body(assignSchema), async (req, res) => {
  const test = await findTest(req.params.id);
  const testers = await User.find({ _id: { $in: req.body.testerIds }, role: 'tester', active: true });
  if (testers.length !== new Set(req.body.testerIds).size) throw new HttpError(400, 'Only active testers can be assigned');

  // Upsert so that already assigned testers keep their original dates.
  await Assignment.bulkWrite(testers.map((t) => ({
    updateOne: {
      filter: { test: test._id, tester: t._id },
      update: { $setOnInsert: { startDate: req.body.startDate } },
      upsert: true,
    },
  })));
  res.status(204).end();
});

testAdminRoutes.get('/:id/assignments', async (req, res) => {
  const test = await findTest(req.params.id);
  const assignments = await Assignment.find({ test: test._id }).populate('tester', 'fullName email');
  const submissions = await Submission.find({ assignment: { $in: assignments.map((a) => a._id) } });

  res.json(assignments.map((a) => ({
    id: a.id,
    tester: { id: a.tester.id, fullName: a.tester.fullName, email: a.tester.email },
    startDate: a.startDate,
    phase: phase(a, test.totalDays),
    today: dayNumber(a.startDate), // in APP_TIMEZONE, not the browser's
    days: buildTimeline(a, test.totalDays, submissions.filter((s) => s.assignment.equals(a._id))),
  })));
});

testAdminRoutes.delete('/assignments/:id', async (req, res) => {
  await removeAssignments({ _id: req.params.id });
  res.status(204).end();
});

async function findSubmission(id) {
  const submission = await Submission.findById(id);
  if (!submission) throw notFound('Submission');
  return submission;
}

/** For testers who sent the video another way, or whose upload failed. */
testAdminRoutes.post('/assignments/:id/days/:day', async (req, res) => {
  const assignment = await Assignment.findById(req.params.id).populate('test');
  if (!assignment?.test) throw notFound('Assignment');

  const day = Number(req.params.day);
  const lastDay = Math.min(assignment.test.totalDays, dayNumber(assignment.startDate));
  if (!Number.isInteger(day) || day < 1 || day > lastDay) throw new HttpError(400, 'That day cannot be marked yet');

  // The unique index rejects a day that is already submitted.
  const submission = await Submission.create({
    assignment: assignment._id,
    tester: assignment.tester,
    day,
    date: addDays(assignment.startDate, day - 1),
    markedByAdmin: req.user._id,
    approvedBy: req.user._id,
  });
  res.status(201).json({ emailSent: await sendApprovalEmail(submission) });
});

/** Undoes a mark made by mistake. Real tester submissions cannot be removed here. */
testAdminRoutes.delete('/submissions/:id/mark', async (req, res) => {
  const submission = await findSubmission(req.params.id);
  if (!submission.markedByAdmin) throw new HttpError(400, 'This day was submitted by the tester');
  await submission.deleteOne();
  res.status(204).end();
});

/** Approving a day deletes its screenshots and emails the tester. */
testAdminRoutes.post('/submissions/:id/approve', async (req, res) => {
  const submission = await findSubmission(req.params.id);
  if (submission.approvedBy) throw new HttpError(409, 'This day is already approved');

  // Delete first: if storage fails nothing is marked, and approving again is safe.
  for (const image of submission.images) await removeObject(image.key);
  submission.images = [];
  submission.approvedBy = req.user._id;
  await submission.save();
  res.json({ emailSent: await sendApprovalEmail(submission) });
});

testAdminRoutes.get('/submissions/:id/images', async (req, res) => {
  const { images, day, tester } = await findSubmission(req.params.id);
  res.json(await Promise.all(images.map(async ({ key, contentType }, i) => {
    const name = `day${day}-${tester}-${i + 1}.${IMAGE_TYPES[contentType]}`;
    const type = { ResponseContentType: contentType };
    return {
      name,
      view: await signDownload(key, type),
      download: await signDownload(key, { ...type, ResponseContentDisposition: `attachment; filename="${name}"` }),
    };
  })));
});
