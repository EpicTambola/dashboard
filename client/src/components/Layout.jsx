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
      <aside className="sticky top-0 hidden h-svh w-56 shrink-0 flex-col gap-6 bg-ink p-3 text-white md:flex">
        <Link to="/" className="px-3 pt-2"><Brand /></Link>
        <nav className="flex flex-1 flex-col gap-1">
          {pages.map(({ path, label, icon: Icon }) => (
            <NavLink key={path} to={path} end
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-full px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-white text-ink' : 'text-white/60 hover:bg-white/10 hover:text-white'}`}>
              <Icon className="size-4" /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2 rounded-2xl bg-white/10 p-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{user.fullName}</p>
            <p className="text-xs text-white/60">{user.role}</p>
          </div>
          <button onClick={logout} aria-label="Log out" className="p-1 text-white/70 hover:text-white">
            <LogOut className="size-4" />
          </button>
        </div>
      </aside>

      <header className="sticky top-0 z-10 flex h-12 items-center justify-between bg-ink px-4 text-white md:hidden">
        <Link to="/"><Brand /></Link>
        <button className="p-2" onClick={logout} aria-label="Log out"><LogOut className="size-5" /></button>
      </header>

      <main className="mx-auto flex w-full max-w-3xl min-w-0 flex-col gap-4 px-4 pt-5 pb-24 md:px-8 md:pt-8 md:pb-10">
        <Outlet />
      </main>

      {/* Phones: a floating bar, within thumb reach. */}
      <nav className="fixed inset-x-2 bottom-2 z-10 flex justify-around rounded-2xl bg-ink p-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] shadow-lg md:hidden">
        {pages.map(({ path, label, icon: Icon }) => (
          <NavLink key={path} to={path} end
            className={({ isActive }) =>
              `flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-xl py-1.5 text-[10px] font-medium ${isActive ? 'bg-white text-ink' : 'text-white/60'}`}>
            <Icon className="size-[18px]" />{label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
