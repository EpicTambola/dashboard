import { Router } from 'express';
import { z } from 'zod';
import { PERMISSIONS, TASK_STATUSES } from '../../config/constants.js';
import { can } from '../../middleware/auth.js';
import { body, checkId, objectId } from '../../middleware/validate.js';
import { canManageRole } from '../../utils/access.js';
import { HttpError, notFound } from '../../utils/httpError.js';
import { User } from '../users/user.model.js';
import { Task } from './task.model.js';

export const taskRoutes = Router();
taskRoutes.param('id', checkId);
taskRoutes.use(can('tasks:work'));

const fields = z.object({
  title: z.string().trim().min(1, 'required').max(200),
  description: z.string().trim().max(5000),
  status: z.enum(TASK_STATUSES),
  assignee: objectId,
});

const manages = (user) => PERMISSIONS['tasks:manage'].includes(user.role);
// Managers see every task; everyone else only their own.
const scope = (user) => (manages(user) ? {} : { assignee: user._id });
const populate = (query) => query.populate('assignee', 'fullName role').populate('comments.author', 'fullName');

async function findTask(req) {
  const task = await Task.findOne({ _id: req.params.id, ...scope(req.user) });
  if (!task) throw notFound('Task');
  return task;
}

// A task belonging to another admin or superadmin is read-only for a plain admin.
const mayChangeFor = (actor, assignee) => String(assignee._id) === actor.id || canManageRole(actor, assignee.role);

async function assertAssignable(actor, id) {
  const assignee = await User.findOne({ _id: id, active: true, role: { $in: PERMISSIONS['tasks:work'] } });
  if (!assignee) throw new HttpError(400, 'Tasks can only be assigned to an active admin or employee');
  if (!mayChangeFor(actor, assignee)) throw new HttpError(403, 'Only a superadmin can assign tasks to admins');
}

async function findEditableTask(req) {
  const task = await findTask(req);
  if (manages(req.user)) {
    const assignee = await User.findById(task.assignee);
    if (assignee && !mayChangeFor(req.user, assignee)) throw new HttpError(403, 'Only a superadmin can change this task');
  }
  return task;
}

const send = async (res, task, status = 200) => res.status(status).json(await populate(Task.findById(task.id)));

taskRoutes.get('/', async (req, res) => {
  res.json(await populate(Task.find(scope(req.user)).sort({ createdAt: -1 }).limit(500)));
});

taskRoutes.post('/', can('tasks:manage'),
  body(fields.extend({ description: fields.shape.description.default(''), status: fields.shape.status.default('todo') })),
  async (req, res) => {
    await assertAssignable(req.user, req.body.assignee);
    await send(res, await Task.create({ ...req.body, createdBy: req.user._id }), 201);
  });

taskRoutes.patch('/:id', can('tasks:manage'), body(fields.partial()), async (req, res) => {
  const task = await findEditableTask(req);
  if (req.body.assignee) await assertAssignable(req.user, req.body.assignee);
  await send(res, await task.set(req.body).save());
});

taskRoutes.patch('/:id/status', body(fields.pick({ status: true })), async (req, res) => {
  const task = await findEditableTask(req);
  await send(res, await task.set(req.body).save());
});

taskRoutes.post('/:id/comments', body(z.object({ text: z.string().trim().min(1).max(2000) })), async (req, res) => {
  const task = await findTask(req);
  task.comments.push({ author: req.user._id, text: req.body.text });
  await send(res, await task.save(), 201);
});

taskRoutes.delete('/:id', can('tasks:manage'), async (req, res) => {
  await (await findEditableTask(req)).deleteOne();
  res.status(204).end();
});
