import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ActionLink({ page, primary }) {
  const { path, label, hint, icon: Icon } = page;
  return (
    <Link to={path}
      className={`group flex items-center gap-3 rounded-2xl border p-4 transition ${primary ? 'border-ink bg-ink text-cream' : 'border-line bg-panel hover:border-ink'}`}>
      <span className={`grid size-10 shrink-0 place-items-center rounded-xl border ${primary ? 'border-white/10 bg-white/10' : 'border-line bg-cream'}`}>
        <Icon className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-extrabold">{label}</span>
        <span className={`block text-xs ${primary ? 'text-cream/70' : 'text-muted'}`}>{hint}</span>
      </span>
      <ArrowRight className="size-4 transition group-hover:translate-x-1" />
    </Link>
  );
}
