import { LogOut } from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { pagesFor } from '../config/pages.js';
import { useAuth } from '../context/AuthContext.jsx';
import Brand from './Brand.jsx';

export default function Layout() {
  const { user, logout } = useAuth();
  const pages = pagesFor(user.role);

  return (
    <div className="md:flex">
      {/* Desktop: a quiet sidebar. */}
      <aside className="sticky top-0 hidden h-svh w-56 shrink-0 flex-col gap-6 border-r border-line p-4 md:flex">
        <Link to="/" className="px-3 py-1"><Brand /></Link>
        <nav className="flex flex-1 flex-col gap-1">
          {pages.map(({ path, label, icon: Icon }) => (
            <NavLink key={path} to={path} end
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium ${isActive ? 'bg-ink text-cream' : 'text-muted hover:bg-line/50 hover:text-ink'}`}>
              <Icon className="size-4" /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-line px-3 pt-3">
          <p className="text-sm font-medium">{user.fullName}</p>
          <p className="text-xs text-muted capitalize">{user.role}</p>
          <button className="mt-3 flex items-center gap-2 text-sm text-muted hover:text-ink" onClick={logout}>
            <LogOut className="size-4" /> Log out
          </button>
        </div>
      </aside>

      <header className="sticky top-0 z-10 flex h-13 items-center justify-between border-b border-line bg-cream px-4 md:hidden">
        <Link to="/"><Brand /></Link>
        <button className="p-2" onClick={logout} aria-label="Log out"><LogOut className="size-5" /></button>
      </header>

      <main className="mx-auto flex w-full max-w-4xl min-w-0 flex-col gap-6 px-4 pt-6 pb-24 md:px-8 md:pt-8 md:pb-10">
        <Outlet />
      </main>

      {/* Phones: thumb-friendly bar at the bottom. */}
      <nav className="fixed inset-x-0 bottom-0 z-10 flex border-t border-line bg-panel pb-[env(safe-area-inset-bottom)] md:hidden">
        {pages.map(({ path, label, icon: Icon }) => (
          <NavLink key={path} to={path} end
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center gap-1 border-t-2 py-2 text-[11px] font-medium ${isActive ? 'border-ink text-ink' : 'border-transparent text-muted'}`}>
            <Icon className="size-5" />{label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
