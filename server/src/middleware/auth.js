import { PERMISSIONS } from '../config/constants.js';
import { User } from '../modules/users/user.model.js';
import { HttpError } from '../utils/httpError.js';

// Re-reads the user on every request so role changes and deactivation apply at once.
export async function requireAuth(req, res, next) {
  const { userId, version } = req.session;
  if (!userId) throw new HttpError(401, 'Please log in');

  const user = await User.findById(userId);
  if (!user || !user.active || user.sessionVersion !== version) {
    await new Promise((done) => req.session.destroy(done));
    throw new HttpError(401, 'Session expired, please log in again');
  }
  req.user = user;
  next();
}

export const can = (permission) => (req, res, next) => {
  if (!PERMISSIONS[permission]?.includes(req.user.role)) throw new HttpError(403, 'Not allowed');
  next();
};
