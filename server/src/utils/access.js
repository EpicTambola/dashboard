import { MANAGEABLE_ROLES } from '../config/constants.js';
import { HttpError } from './httpError.js';

export const canManageRole = (actor, role) => Boolean(MANAGEABLE_ROLES[actor.role]?.includes(role));

export function assertCanManage(actor, role) {
  if (!canManageRole(actor, role)) throw new HttpError(403, 'Only a superadmin can change admin accounts');
}
