import { notify } from '../email/notify.js';
import { User } from '../users/user.model.js';
import { Assignment, Submission } from './test.models.js';

/** Tells the tester a day was approved and how many are left. */
export async function sendApprovalEmail({ assignment: assignmentId, tester, day }) {
  const [user, assignment, approved] = await Promise.all([
    User.findById(tester),
    Assignment.findById(assignmentId).populate('test'),
    Submission.countDocuments({ assignment: assignmentId, approvedBy: { $ne: null } }),
  ]);
  if (!user?.active || !assignment?.test) return false;

  const { title, totalDays } = assignment.test;
  return notify('approval', { user, day, testTitle: title, remaining: Math.max(totalDays - approved, 0) });
}
