import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ErrorText } from '../../components/ui.jsx';
import { pagesFor } from '../../config/pages.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';

const today = () => new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });

export default function DashboardPage() {
  const { user } = useAuth();
  const { data: stats, error } = useFetch('/stats');
  const links = pagesFor(user.role).filter((p) => p.path !== '/');

  return (
    <>
      <section className="rounded-2xl bg-ink p-5 text-white">
        <p className="text-xs text-white/60">{today()}</p>
        <h1>Hello, {user.fullName.split(' ')[0]}</h1>
      </section>
      <ErrorText>{error}</ErrorText>
      {stats && (
        <section aria-label="Your stats" className="flex flex-wrap gap-2">
          {stats.map((s) => (
            <div key={s.label} className="card grow basis-[45%] gap-0 sm:basis-[30%]">
              <strong className="text-3xl font-semibold tracking-tight tabular-nums">{s.value}</strong>
              <span className="text-xs text-muted">{s.label}</span>
            </div>
          ))}
        </section>
      )}
      <nav aria-label="Shortcuts" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {links.map(({ path, label, hint, icon: Icon }) => (
          <Link key={path} to={path} className="card group gap-2 transition hover:ring-ink">
            <span className="flex items-center justify-between">
              <Icon className="size-5" />
              <ArrowUpRight className="size-4 text-muted group-hover:text-ink" />
            </span>
            <span>
              <span className="block text-sm font-semibold">{label}</span>
              <span className="block text-xs text-muted">{hint}</span>
            </span>
          </Link>
        ))}
      </nav>
    </>
  );
}
