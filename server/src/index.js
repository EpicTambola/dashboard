import mongoose from 'mongoose';
import { env } from './config/env.js';
import { createApp } from './app.js';

try {
  await mongoose.connect(env.MONGO_URI);
} catch (err) {
  console.error(`Could not connect to MongoDB: ${err.message}`);
  console.error('On Atlas, check Network Access allows this server (for Render: 0.0.0.0/0) and that MONGO_URI is right.');
  process.exit(1);
}
const server = createApp().listen(env.PORT, () => console.log(`API listening on ${env.PORT}`));

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => {
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  });
}
