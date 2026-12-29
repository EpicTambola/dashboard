import { ChevronDown, Eye, EyeOff, Plus, Star } from 'lucide-react';
import { useState } from 'react';

export const Field = ({ label, children }) => (
  <label className="label">
    <span>{label}</span>
    {children}
  </label>
);

export function PasswordInput(props) {
  const [show, setShow] = useState(false);
  const Icon = show ? EyeOff : Eye;
  return (
    <span className="relative block">
      <input {...props} className="input pr-11" type={show ? 'text' : 'password'} />
      <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}
        aria-pressed={show} className="absolute inset-y-0 right-0 grid w-10 place-items-center text-muted hover:text-ink">
        <Icon className="size-4" />
      </button>
    </span>
  );
}

export const ErrorText = ({ children }) =>
  children ? <p role="alert" className="rounded-xl border border-ink bg-white px-3 py-2 text-sm font-semibold">{children}</p> : null;

export const Badge = ({ children, solid }) => (
  <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${solid ? 'border-ink bg-ink text-white' : 'border-line bg-canvas'}`}>
    {children}
  </span>
);

/** Own bar instead of <progress>, which browsers paint in their own colours. */
export const Progress = ({ value, max, label }) => (
  <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemax={max}
    className="h-1.5 w-full overflow-hidden rounded-full bg-line">
    <div className="h-full bg-ink transition-all" style={{ width: `${(value / max) * 100}%` }} />
  </div>
);

export const Empty = ({ children }) => (
  <p className="rounded-lg border border-dashed border-line p-5 text-center text-sm text-muted">{children}</p>
);

export const PageTitle = ({ title, children }) => (
  <div className="flex flex-wrap items-center justify-between gap-2">
    <h1>{title}</h1>
    {children}
  </div>
);

/** A card that stays closed until needed, to keep pages uncluttered. */
export const Disclosure = ({ title, children }) => (
  <details className="group rounded-2xl bg-panel shadow-sm ring-1 ring-ink/5">
    <summary className="flex list-none items-center gap-2 p-4 text-sm font-bold">
      <Plus className="size-4 transition group-open:rotate-45" /> {title}
    </summary>
    <div className="flex flex-col gap-3 border-t border-line p-4">{children}</div>
  </details>
);

export const More = ({ label, children }) => (
  <details className="group">
    <summary className="flex list-none items-center gap-1 text-sm font-semibold">
      <ChevronDown className="size-4 transition group-open:rotate-180" /> {label}
    </summary>
    <div className="mt-3 flex flex-col gap-3">{children}</div>
  </details>
);

export const Options = ({ items }) =>
  Object.entries(items).map(([value, label]) => <option key={value} value={value}>{label}</option>);

export function Rating({ value, className = 'size-4' }) {
  return (
    <span className="inline-flex gap-0.5" role="img" aria-label={`${value} of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => <Star key={n} className={`${className} ${n <= value ? 'fill-ink' : 'text-muted/50'}`} />)}
    </span>
  );
}

export function StarInput({ value, onChange }) {
  return (
    <div role="radiogroup" aria-label="Experience rating" className="flex">
      {[1, 2, 3, 4, 5].map((n) => (
        <button type="button" key={n} role="radio" aria-checked={value === n} aria-label={`${n} of 5`}
          onClick={() => onChange(n)} className="p-1">
          <Star className={`size-7 ${n <= value ? 'fill-ink' : 'text-muted/60'}`} />
        </button>
      ))}
    </div>
  );
}

/** Reads a form's named inputs into an object. */
export const formValues = (form) => Object.fromEntries(new FormData(form));
