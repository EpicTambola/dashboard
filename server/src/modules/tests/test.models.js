import mongoose from 'mongoose';
import { TEST_TYPES } from '../../config/constants.js';

const { ObjectId } = mongoose.Schema.Types;

const testSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: '' },
    type: { type: String, enum: TEST_TYPES, required: true },
    totalDays: { type: Number, required: true },
  },
  { timestamps: true },
);

const assignmentSchema = new mongoose.Schema(
  {
    test: { type: ObjectId, ref: 'Test', required: true },
    tester: { type: ObjectId, ref: 'User', required: true, index: true },
    startDate: { type: String, required: true }, // YYYY-MM-DD in APP_TIMEZONE
  },
  { timestamps: true },
);
assignmentSchema.index({ test: 1, tester: 1 }, { unique: true });

const submissionSchema = new mongoose.Schema(
  {
    assignment: { type: ObjectId, ref: 'Assignment', required: true },
    tester: { type: ObjectId, ref: 'User', required: true, index: true },
    day: { type: Number, required: true },
    date: { type: String, required: true, index: true },
    // Entries added by an admin have no rating or screenshots.
    markedByAdmin: { type: ObjectId, ref: 'User' },
    rating: { type: Number, min: 1, max: 5, required() { return !this.markedByAdmin; } },
    bug: { type: String, default: '' },
    // Deleted and emptied when the admin approves the day.
    images: [{ _id: false, key: { type: String, required: true }, contentType: { type: String, required: true } }],
    approvedBy: { type: ObjectId, ref: 'User' },
  },
  { timestamps: true },
);
// One submission per assignment per day, enforced by the database.
submissionSchema.index({ assignment: 1, day: 1 }, { unique: true });

export const Test = mongoose.model('Test', testSchema);
export const Assignment = mongoose.model('Assignment', assignmentSchema);
export const Submission = mongoose.model('Submission', submissionSchema);
