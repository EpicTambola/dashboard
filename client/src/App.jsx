import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { pagesFor } from './config/pages.js';
import { useAuth } from './context/AuthContext.jsx';
import LoginPage from './features/auth/LoginPage.jsx';

export default function App() {
  const { user, loading } = useAuth();

  if (loading) return <p className="py-20 text-center text-muted">Loading…</p>;
  if (!user) return <LoginPage />;

  // Only pages allowed for this role get a route. The server enforces the same rules.
  return (
    <Routes>
      <Route element={<Layout />}>
        {pagesFor(user.role).map(({ path, component: Page }) => (
          <Route key={path} path={path} element={<Page />} />
        ))}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
