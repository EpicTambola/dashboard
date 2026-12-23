import { ClipboardCheck, FlaskConical, House, ListTodo, UserRound, Users } from 'lucide-react';
import DashboardPage from '../features/dashboard/DashboardPage.jsx';
import ProfilePage from '../features/profile/ProfilePage.jsx';
import TasksPage from '../features/tasks/TasksPage.jsx';
import MyTestsPage from '../features/testing/MyTestsPage.jsx';
import TestsPage from '../features/tests/TestsPage.jsx';
import UsersPage from '../features/users/UsersPage.jsx';
import { ROLES } from './constants.js';

// To add a page: create it under features/ and add one entry here.
// It appears in the navigation and on the home screen.
const PAGES = [
  { path: '/', label: 'Home', icon: House, component: DashboardPage, roles: ROLES },
  { path: '/users', label: 'Users', icon: Users, component: UsersPage, roles: ['admin'],
    hint: 'Add people and award certificates' },
  { path: '/tasks', label: 'Tasks', icon: ListTodo, component: TasksPage, roles: ['admin', 'employee'],
    hint: 'Track progress and comment' },
  { path: '/tests', label: 'Testing', icon: FlaskConical, component: TestsPage, roles: ['admin'],
    hint: 'Create tests and review reports' },
  { path: '/my-tests', label: 'My tests', icon: ClipboardCheck, component: MyTestsPage, roles: ['tester'],
    hint: "Submit today's video and feedback" },
  { path: '/profile', label: 'Profile', icon: UserRound, component: ProfilePage, roles: ROLES,
    hint: 'Your details and certificates' },
];

export const pagesFor = (role) => PAGES.filter((p) => p.roles.includes(role));
