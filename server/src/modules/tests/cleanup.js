import { removeObject } from '../../config/s3.js';
import { Assignment, Submission } from './test.models.js';

/** Deletes assignments together with their submissions and screenshots. */
export async function removeAssignments(filter) {
  const ids = await Assignment.find(filter).distinct('_id');
  const submissions = await Submission.find({ assignment: { $in: ids } });
  for (const s of submissions) for (const image of s.images) await removeObject(image.key);
  await Submission.deleteMany({ assignment: { $in: ids } });
  await Assignment.deleteMany({ _id: { $in: ids } });
}
