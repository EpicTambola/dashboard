import { dayNumber } from '../../utils/dates.js';
import { Assignment, Submission } from './test.models.js';
import { phase } from './timeline.js';

/** Ids of testers who still have to submit for today. */
export async function pendingTesterIds() {
  const assignments = await Assignment.find().populate('test');
  const active = assignments.filter((a) => a.test && phase(a, a.test.totalDays) === 'active');
  const submissions = await Submission.find({ assignment: { $in: active.map((a) => a._id) } }, 'assignment day');
  const done = new Set(submissions.map((s) => `${s.assignment}:${s.day}`));
  return new Set(active.filter((a) => !done.has(`${a.id}:${dayNumber(a.startDate)}`)).map((a) => String(a.tester)));
}
