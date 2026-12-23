import {
  S3Client, PutObjectCommand, GetObjectCommand, HeadObjectCommand,
  CopyObjectCommand, DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { env } from './env.js';

export const s3 = new S3Client({
  region: env.AWS_REGION,
  endpoint: env.AWS_ENDPOINT_URL_S3,
  forcePathStyle: env.S3_FORCE_PATH_STYLE === 'true',
  // Without this the SDK signs a checksum that browser uploads cannot supply.
  requestChecksumCalculation: 'WHEN_REQUIRED',
  responseChecksumValidation: 'WHEN_REQUIRED',
});

const Bucket = env.BUCKET_NAME;

export const signUpload = (Key, size, contentType = 'video/mp4') =>
  getSignedUrl(s3, new PutObjectCommand({ Bucket, Key, ContentType: contentType, ContentLength: size }), {
    expiresIn: 15 * 60,
  });

/** `options` can override response headers, e.g. to force a download. */
export const signDownload = (Key, options = {}) =>
  getSignedUrl(s3, new GetObjectCommand({ Bucket, Key, ...options }), { expiresIn: 10 * 60 });

/** Returns { size, start } with the first 12 bytes, or null if the object does not exist. */
export async function inspectObject(Key) {
  try {
    const head = await s3.send(new HeadObjectCommand({ Bucket, Key }));
    if (!head.ContentLength) return { size: 0, start: Buffer.alloc(0) };
    const part = await s3.send(new GetObjectCommand({ Bucket, Key, Range: 'bytes=0-11' }));
    return { size: head.ContentLength, start: Buffer.from(await part.Body.transformToByteArray()) };
  } catch (err) {
    if (err.$metadata?.httpStatusCode === 404) return null;
    throw err;
  }
}

/** Returns { size, isMp4 }, or null if missing. MP4 files carry "ftyp" at byte offset 4. */
export async function inspectVideo(Key) {
  const found = await inspectObject(Key);
  return found && { size: found.size, isMp4: found.start.subarray(4, 8).toString() === 'ftyp' };
}

export async function moveObject(from, to) {
  await s3.send(new CopyObjectCommand({ Bucket, CopySource: `${Bucket}/${from}`, Key: to }));
  await removeObject(from);
}

export const removeObject = (Key) => s3.send(new DeleteObjectCommand({ Bucket, Key }));
