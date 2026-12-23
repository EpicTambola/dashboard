import mongoose from 'mongoose';
import { env } from './config/env.js';
import { createApp } from './app.js';

await mongoose.connect(env.MONGO_URI);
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
