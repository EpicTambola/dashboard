import { ChevronRight } from 'lucide-react';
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
      <div>
        <p className="text-sm text-muted">{today()}</p>
        <h1>Hello, {user.fullName.split(' ')[0]}</h1>
      </div>
      <ErrorText>{error}</ErrorText>
      {stats && (
        <section aria-label="Your stats" className="flex flex-wrap gap-px overflow-hidden rounded-lg border border-line bg-line">
          {stats.map((s) => (
            // Tiles grow to fill the last row, whatever their number.
            <div key={s.label} className="grow basis-[45%] bg-panel p-4 sm:basis-[30%]">
              <span className="text-xs text-muted">{s.label}</span>
              <strong className="block text-2xl font-semibold tabular-nums">{s.value}</strong>
            </div>
          ))}
        </section>
      )}
      <nav aria-label="Shortcuts" className="list">
        {links.map(({ path, label, hint, icon: Icon }) => (
          <Link key={path} to={path} className="flex items-center gap-3 p-4 hover:bg-cream">
            <Icon className="size-5 shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">{label}</span>
              <span className="block text-xs text-muted">{hint}</span>
            </span>
            <ChevronRight className="size-4 text-muted" />
          </Link>
        ))}
      </nav>
    </>
  );
}
