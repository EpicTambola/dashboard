import { Award, ClipboardCheck, FlaskConical, House, ListTodo, Mail, UserRound, Users } from 'lucide-react';
import CertificatesPage from '../features/certificates/CertificatesPage.jsx';
import EmailPage from '../features/email/EmailPage.jsx';
import DashboardPage from '../features/dashboard/DashboardPage.jsx';
import ProfilePage from '../features/profile/ProfilePage.jsx';
import TasksPage from '../features/tasks/TasksPage.jsx';
import MyTestsPage from '../features/testing/MyTestsPage.jsx';
import TestsPage from '../features/tests/TestsPage.jsx';
import UsersPage from '../features/users/UsersPage.jsx';
import { ADMIN_ROLES, ROLES } from './constants.js';

// To add a page: create it under features/ and add one entry here.
// It appears in the navigation and on the home screen.
const PAGES = [
  { path: '/', label: 'Home', icon: House, component: DashboardPage, roles: ROLES },
  { path: '/users', label: 'Users', icon: Users, component: UsersPage, roles: ADMIN_ROLES,
    hint: 'Add and manage people' },
  { path: '/tasks', label: 'Tasks', icon: ListTodo, component: TasksPage, roles: [...ADMIN_ROLES, 'employee'],
    hint: 'Track progress and comment' },
  { path: '/tests', label: 'Testing', icon: FlaskConical, component: TestsPage, roles: ADMIN_ROLES,
    hint: 'Review screenshots and approve days' },
  { path: '/certificates', label: 'Awards', icon: Award, component: CertificatesPage, roles: ADMIN_ROLES,
    hint: 'Award certificates' },
  { path: '/email', label: 'Email', icon: Mail, component: EmailPage, roles: ADMIN_ROLES,
    hint: 'Send to one person or many' },
  { path: '/my-tests', label: 'My tests', icon: ClipboardCheck, component: MyTestsPage, roles: ['tester'],
    hint: "Upload today's screenshots and feedback" },
  { path: '/profile', label: 'Profile', icon: UserRound, component: ProfilePage, roles: ROLES,
    hint: 'Your details and certificates' },
];

export const pagesFor = (role) => PAGES.filter((p) => p.roles.includes(role));
