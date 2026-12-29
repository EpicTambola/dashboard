export const ROLES = ['superadmin', 'admin', 'employee', 'tester', 'visitor'];

// The single place that decides who can do what.
export const PERMISSIONS = {
  'users:view': ['superadmin', 'admin'],
  // Creating or changing any account, admins included.
  'users:manage': ['superadmin'],
  'email:send': ['superadmin', 'admin'],
  'tasks:manage': ['superadmin', 'admin'],
  'tasks:work': ['superadmin', 'admin', 'employee'],
  'tests:manage': ['superadmin', 'admin'],
  'tests:submit': ['tester'],
  'certificates:manage': ['superadmin', 'admin'],
};

export const TASK_STATUSES = ['todo', 'in_progress', 'blocked', 'done'];
// Add a new tester section here (and in client/src/config/constants.js).
export const TEST_TYPES = ['play_store', 'feature'];

export const MAX_TEST_DAYS = 365;
export const MAX_SCREENSHOTS = 3;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
