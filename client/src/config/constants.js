export const ROLES = ['superadmin', 'admin', 'employee', 'tester', 'visitor'];
export const ADMIN_ROLES = ['superadmin', 'admin'];
export const isAdmin = (user) => ADMIN_ROLES.includes(user.role);

// Mirrors the server, which enforces it: plain admins cannot change admin or superadmin accounts.
export const manageableRoles = (actor) => (actor.role === 'superadmin' ? ROLES : ['employee', 'tester', 'visitor']);
export const canManage = (actor, role) => isAdmin(actor) && manageableRoles(actor).includes(role);

export const TASK_STATUSES = { todo: 'To do', in_progress: 'In progress', blocked: 'Blocked', done: 'Done' };

// Each entry becomes a section for testers. Keep keys in step with the server.
export const TEST_TYPES = {
  play_store: 'Google Publish QA testing',
  feature: 'Particular feature testing',
};

export const EMAIL_TEMPLATES = {
  custom: 'Custom message',
  onboarding: 'Onboarding (login details)',
  reminder: 'Testing reminder',
  certificate: 'Certificate earned',
  approval: 'Day approved (automatic)',
};

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_SCREENSHOTS = 3;
export const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];

export const BRAND = 'EpicTambola';
