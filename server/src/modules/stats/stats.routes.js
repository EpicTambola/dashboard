import { Router } from 'express';
import { TASK_STATUSES } from '../../config/constants.js';
import { dateString } from '../../utils/dates.js';
import { Task } from '../tasks/task.model.js';
import { Assignment, Submission, Test } from '../tests/test.models.js';
import { phase, buildTimeline } from '../tests/timeline.js';
import { User } from '../users/user.model.js';

export const statsRoutes = Router();

async function taskStats(match = {}) {
  const rows = await Task.aggregate([{ $match: match }, { $group: { _id: '$status', count: { $sum: 1 } } }]);
  const counts = Object.fromEntries(TASK_STATUSES.map((s) => [s, 0]));
  for (const { _id, count } of rows) counts[_id] = count;
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  return { ...counts, total, completion: total ? Math.round((counts.done / total) * 100) : 0 };
}

const card = (label, value) => ({ label, value });
const taskCards = (t) => [
  card('Total tasks', t.total), card('To do', t.todo), card('In progress', t.in_progress),
  card('Blocked', t.blocked), card('Done', t.done), card('Completion', `${t.completion}%`),
];

// One builder per role: the dashboard just renders whatever cards come back.
const builders = {
  async admin() {
    const [users, tests, today, tasks] = await Promise.all([
      User.countDocuments({ active: true }),
      Test.countDocuments(),
      Submission.countDocuments({ date: dateString() }),
      taskStats(),
    ]);
    return [card('Active users', users), card('Tests', tests), card('Submissions today', today), ...taskCards(tasks)];
  },
  async employee(user) {
    return taskCards(await taskStats({ assignee: user._id }));
  },
  async tester(user) {
    const assignments = await Assignment.find({ tester: user._id }).populate('test');
    const submissions = await Submission.find({ tester: user._id });
    const valid = assignments.filter((a) => a.test);
    const days = valid.flatMap((a) =>
      buildTimeline(a, a.test.totalDays, submissions.filter((s) => s.assignment.equals(a._id))));
    return [
      card('Active tests', valid.filter((a) => phase(a, a.test.totalDays) === 'active').length),
      card('Days submitted', days.filter((d) => d.status === 'submitted').length),
      card('Days approved', days.filter((d) => d.submission?.approved).length),
      card('Days missed', days.filter((d) => d.status === 'missed').length),
      card('Pending today', days.filter((d) => d.status === 'open').length),
    ];
  },
  // Visitors get totals only, no names or content.
  async visitor() {
    return taskCards(await taskStats());
  },
};

builders.superadmin = builders.admin;

statsRoutes.get('/', async (req, res) => {
  res.json(await builders[req.user.role](req.user));
});
