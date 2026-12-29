import { useState } from 'react';
import { Badge } from '../../components/ui.jsx';

// Who each template can go to.
const ELIGIBLE = {
  onboarding: (u) => u.canReset,
  reminder: (u) => u.role === 'tester',
  certificate: (u) => u.hasCertificate,
  custom: () => true,
};

export default function Recipients({ users, template, selected, onChange }) {
  const [search, setSearch] = useState('');
  const eligible = users.filter(ELIGIBLE[template]);
  const query = search.trim().toLowerCase();
  const shown = eligible.filter((u) => `${u.fullName} ${u.email} ${u.role}`.toLowerCase().includes(query));
  const pending = eligible.filter((u) => u.pendingToday);

  const toggle = (id) => onChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
  const selectShown = () => onChange([...new Set([...selected, ...shown.map((u) => u.id)])]);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2>Recipients <span className="font-normal text-muted">({selected.length} selected)</span></h2>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-outline" onClick={selectShown}>Select all</button>
          {template === 'reminder' && (
            <button type="button" className="btn btn-outline" onClick={() => onChange(pending.map((u) => u.id))}>
              Pending today ({pending.length})
            </button>
          )}
          <button type="button" className="btn btn-outline" onClick={() => onChange([])}>Clear</button>
        </div>
      </div>
      <input className="input" type="search" aria-label="Search recipients" placeholder="Search name, email or role"
        value={search} onChange={(e) => setSearch(e.target.value)} />
      <ul className="max-h-56 divide-y divide-line overflow-y-auto rounded-xl border border-line">
        {shown.map((u) => (
          <li key={u.id}>
            <label className="flex cursor-pointer items-center gap-3 px-3 py-2 text-sm">
              <input type="checkbox" className="size-4 shrink-0 accent-ink" checked={selected.includes(u.id)} onChange={() => toggle(u.id)} />
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{u.fullName}</span>
                <span className="block text-xs text-muted">{u.email}</span>
              </span>
              <Badge>{u.role}</Badge>
            </label>
          </li>
        ))}
        {shown.length === 0 && <li className="p-3 text-sm text-muted">Nobody matches.</li>}
      </ul>
    </div>
  );
}
