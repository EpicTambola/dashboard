export const ROLES = ['admin', 'employee', 'tester', 'visitor'];

// The single place that decides who can do what.
export const PERMISSIONS = {
  'users:manage': ['admin'],
  'tasks:manage': ['admin'],
  'tasks:work': ['admin', 'employee'],
  'tests:manage': ['admin'],
  'tests:submit': ['tester'],
  'certificates:manage': ['admin'],
};

export const TASK_STATUSES = ['todo', 'in_progress', 'blocked', 'done'];
// Add a new tester section here (and in client/src/config/constants.js).
export const TEST_TYPES = ['play_store', 'feature'];

export const MAX_TEST_DAYS = 365;
export const MAX_VIDEO_BYTES = 100 * 1024 * 1024;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
