import { ClipboardCheck, Mail, FlaskConical, House, ListTodo, UserRound, Users } from 'lucide-react';
import DashboardPage from '../features/dashboard/DashboardPage.jsx';
import ProfilePage from '../features/profile/ProfilePage.jsx';
import EmailPage from '../features/email/EmailPage.jsx';
import TasksPage from '../features/tasks/TasksPage.jsx';
import MyTestsPage from '../features/testing/MyTestsPage.jsx';
import TestsPage from '../features/tests/TestsPage.jsx';
import UsersPage from '../features/users/UsersPage.jsx';
import { ROLES } from './constants.js';

// To add a page: create it under features/ and add one entry here.
// It appears in the navigation and on the home screen.
const PAGES = [
  { path: '/', label: 'Home', icon: House, component: DashboardPage, roles: ROLES },
  { path: '/users', label: 'Users', icon: Users, component: UsersPage, roles: ['superadmin', 'admin'],
    hint: 'Add people and award certificates' },
  { path: '/tasks', label: 'Tasks', icon: ListTodo, component: TasksPage, roles: ['superadmin', 'admin', 'employee'],
    hint: 'Track progress and comment' },
  { path: '/tests', label: 'Testing', icon: FlaskConical, component: TestsPage, roles: ['superadmin', 'admin'],
    hint: 'Create tests and review reports' },
  { path: '/email', label: 'Email', icon: Mail, component: EmailPage, roles: ['superadmin', 'admin'],
    hint: 'Send one email or many' },
  { path: '/my-tests', label: 'My tests', icon: ClipboardCheck, Mail, component: MyTestsPage, roles: ['tester'],
    hint: "Submit today's screenshots and feedback" },
  { path: '/profile', label: 'Profile', icon: UserRound, component: ProfilePage, roles: ROLES,
    hint: 'Your details and certificates' },
];

export const pagesFor = (role) => PAGES.filter((p) => p.roles.includes(role));
