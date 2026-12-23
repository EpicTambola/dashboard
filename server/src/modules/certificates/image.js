export const IMAGE_TYPES = { 'image/png': 'png', 'image/jpeg': 'jpg' };

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const JPEG = Buffer.from([0xff, 0xd8, 0xff]);

/** Detects the real type from the file's first bytes, ignoring its name. */
export function detectImage(start) {
  if (start.subarray(0, PNG.length).equals(PNG)) return 'image/png';
  if (start.subarray(0, JPEG.length).equals(JPEG)) return 'image/jpeg';
  return null;
}
