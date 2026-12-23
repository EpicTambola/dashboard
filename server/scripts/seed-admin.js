import mongoose from 'mongoose';
import { env } from '../src/config/env.js';
import { User, hashPassword } from '../src/modules/users/user.model.js';

const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME = 'Admin' } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters)');
  process.exit(1);
}

await mongoose.connect(env.MONGO_URI);
if (await User.exists({ email: ADMIN_EMAIL.toLowerCase() })) {
  console.log('That user already exists, nothing changed');
} else {
  await User.create({ fullName: ADMIN_NAME, email: ADMIN_EMAIL, role: 'admin', passwordHash: await hashPassword(ADMIN_PASSWORD) });
  console.log('Admin created');
}
await mongoose.disconnect();
