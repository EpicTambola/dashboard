import { removeObject } from '../../config/s3.js';
import { Assignment, Submission } from './test.models.js';

/** Deletes assignments together with their submissions and videos. */
export async function removeAssignments(filter) {
  const ids = await Assignment.find(filter).distinct('_id');
  const submissions = await Submission.find({ assignment: { $in: ids } });
  // videoKey: left over from submissions made before screenshots.
  for (const s of submissions) for (const key of [...s.images, s.get('videoKey')]) if (key) await removeObject(key);
  await Submission.deleteMany({ assignment: { $in: ids } });
  await Assignment.deleteMany({ _id: { $in: ids } });
}
