import mongoose from 'mongoose';
import { env } from '../src/config/env.js';
import { User, hashPassword } from '../src/modules/users/user.model.js';

const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME = 'Super Admin' } = process.env;
if (!ADMIN_EMAIL) {
  console.error('Set ADMIN_EMAIL (and ADMIN_PASSWORD for a new account)');
  process.exit(1);
}

await mongoose.connect(env.MONGO_URI);
const existing = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() });
if (existing) {
  existing.set({ role: 'superadmin', active: true });
  await existing.save();
  console.log('Existing user is now superadmin (password unchanged)');
} else if (!ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8) {
  console.error('Set ADMIN_PASSWORD (8+ characters)');
  process.exitCode = 1;
} else {
  await User.create({ fullName: ADMIN_NAME, email: ADMIN_EMAIL, role: 'superadmin', passwordHash: await hashPassword(ADMIN_PASSWORD) });
  console.log('Superadmin created');
}
await mongoose.disconnect();
