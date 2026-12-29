export const ROLES = ['superadmin', 'admin', 'employee', 'tester', 'visitor'];

export const TASK_STATUSES = { todo: 'To do', in_progress: 'In progress', blocked: 'Blocked', done: 'Done' };

// Each entry becomes a section for testers. Keep keys in step with the server.
export const TEST_TYPES = {
  play_store: 'Google Publish QA testing',
  feature: 'Particular feature testing',
};

export const MAX_SCREENSHOTS = 3;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export const BRAND = 'EpicTambola';
