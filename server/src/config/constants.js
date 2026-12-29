export const ROLES = ['superadmin', 'admin', 'employee', 'tester', 'visitor'];
const ADMINS = ['superadmin', 'admin'];

// The single place that decides who can do what.
export const PERMISSIONS = {
  'users:manage': ADMINS,
  'tasks:manage': ADMINS,
  'tasks:work': [...ADMINS, 'employee'],
  'tests:manage': ADMINS,
  'tests:submit': ['tester'],
  'certificates:manage': ADMINS,
  'email:send': ADMINS,
};

// Which accounts each admin level may change. Plain admins cannot touch admin or superadmin accounts.
export const MANAGEABLE_ROLES = {
  superadmin: ROLES,
  admin: ['employee', 'tester', 'visitor'],
};

export const TASK_STATUSES = ['todo', 'in_progress', 'blocked', 'done'];
// Add a new tester section here (and in client/src/config/constants.js).
export const TEST_TYPES = ['play_store', 'feature'];

export const MAX_TEST_DAYS = 365;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_SCREENSHOTS = 3;
