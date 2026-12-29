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
  await User.updateOne({ email: ADMIN_EMAIL.toLowerCase() }, { role: 'superadmin', active: true });
  console.log('Existing user is now superadmin');
} else {
  await User.create({ fullName: ADMIN_NAME, email: ADMIN_EMAIL, role: 'superadmin', passwordHash: await hashPassword(ADMIN_PASSWORD) });
  console.log('Superadmin created');
}
await mongoose.disconnect();
