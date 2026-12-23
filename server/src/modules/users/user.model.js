import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { ROLES } from '../../config/constants.js';

const schema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, required: true },
    phone: { type: String, default: '' },
    active: { type: Boolean, default: true },
    // Bumped to sign a user out everywhere.
    sessionVersion: { type: Number, default: 0 },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, { _id, fullName, email, role, phone, active }) => ({ id: _id, fullName, email, role, phone, active }),
    },
  },
);

export const hashPassword = (plain) => bcrypt.hash(plain, 12);
export const User = mongoose.model('User', schema);
