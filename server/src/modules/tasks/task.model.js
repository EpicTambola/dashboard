import mongoose from 'mongoose';
import { TASK_STATUSES } from '../../config/constants.js';

const { ObjectId } = mongoose.Schema.Types;

const comment = new mongoose.Schema(
  { author: { type: ObjectId, ref: 'User', required: true }, text: { type: String, required: true } },
  { timestamps: { createdAt: true, updatedAt: false } },
);

const schema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: '' },
    status: { type: String, enum: TASK_STATUSES, default: 'todo' },
    assignee: { type: ObjectId, ref: 'User', required: true, index: true },
    createdBy: { type: ObjectId, ref: 'User', required: true },
    comments: [comment],
  },
  { timestamps: true },
);

export const Task = mongoose.model('Task', schema);
