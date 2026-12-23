import { isValidObjectId } from 'mongoose';
import { z } from 'zod';
import { HttpError, notFound } from '../utils/httpError.js';

/** Replaces req.body with the parsed data, dropping unknown keys. */
export const body = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body ?? {});
  if (!result.success) {
    const { path, message } = result.error.issues[0];
    throw new HttpError(400, path.length ? `${path.join('.')}: ${message}` : message);
  }
  req.body = result.data;
  next();
};

export const checkId = (req, res, next, id) => {
  if (!isValidObjectId(id)) throw notFound();
  next();
};

export const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');
export const password = z.string().min(8, 'at least 8 characters').max(72);
export const fullName = z.string().trim().min(1, 'required').max(100);
export const phone = z.string().trim().regex(/^(\+?[\d\s-]{7,20})?$/, 'Invalid phone number');
export const email = z.string().trim().toLowerCase().pipe(z.email('Invalid email'));
