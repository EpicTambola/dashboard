// Allows the browser to upload straight to the bucket. Run once per environment.
import { PutBucketCorsCommand } from '@aws-sdk/client-s3';
import { env } from '../src/config/env.js';
import { s3 } from '../src/config/s3.js';

await s3.send(new PutBucketCorsCommand({
  Bucket: env.BUCKET_NAME,
  CORSConfiguration: {
    CORSRules: [{
      AllowedOrigins: [env.APP_ORIGIN],
      AllowedMethods: ['GET', 'PUT'],
      AllowedHeaders: ['content-type'],
      MaxAgeSeconds: 3600,
    }],
  },
}));
console.log(`CORS set for ${env.APP_ORIGIN}`);
