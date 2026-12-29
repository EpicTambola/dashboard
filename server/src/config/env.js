import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(4000),
  APP_ORIGIN: z.url(),
  MONGO_URI: z.string().min(1),
  SESSION_SECRET: z.string().min(32, 'must be at least 32 characters'),
  APP_TIMEZONE: z.string().default('Asia/Kolkata'),
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
  AWS_ACCESS_KEY_ID: z.string().min(1),
  AWS_SECRET_ACCESS_KEY: z.string().min(1),
  AWS_REGION: z.string().default('auto'),
  AWS_ENDPOINT_URL_S3: z.url().default('https://t3.storage.dev'),
  BUCKET_NAME: z.string().min(1),
  S3_FORCE_PATH_STYLE: z.enum(['true', 'false']).default('false'),
  // Email is optional: the app runs without it and only sending is unavailable.
  BREVO_API_KEY: z.string().default(''),
  EMAIL_FROM: z.string().default(''),
  EMAIL_FROM_NAME: z.string().default('EpicTambola'),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment:\n' + z.prettifyError(parsed.error));
  process.exit(1);
}

export const env = parsed.data;
export const isProd = env.NODE_ENV === 'production';
