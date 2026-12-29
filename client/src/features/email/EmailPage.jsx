import { useState } from 'react';
import { api } from '../../api/client.js';
import { ErrorText, Field, PageTitle, formValues } from '../../components/ui.jsx';
import { useAction } from '../../hooks/useAction.js';
import { useFetch } from '../../hooks/useFetch.js';

const NAMES = { custom: 'Custom message', reminder: 'Tester reminder', onboarding: 'Onboarding', certificate: 'Certificate' };

export default function EmailPage() {
  const { data: users, error: loadError } = useFetch('/users');
  const [template, setTemplate] = useState('custom');
  const [picked, setPicked] = useState([]);
  const [others, setOthers] = useState('');
  const [role, setRole] = useState('tester');
  const [notice, setNotice] = useState('');
  const { busy, error, run } = useAction();
  const shown = users?.filter((u) => u.active && u.role === role) ?? [];

  const submit = (e) => {
    e.preventDefault();
    const data = formValues(e.target);
    const typed = others.split(/[\s,;]+/).filter(Boolean).map((email) => ({ email }));
    const recipients = [...users.filter((u) => picked.includes(u.id)).map((u) => ({ email: u.email, name: u.fullName })), ...typed];
    setNotice('');
    if (!window.confirm(`Send to ${recipients.length} recipient(s)?`)) return;
    run(async () => setNotice(`Sent to ${(await api.post('/email', { template, recipients, data })).sent}`));
  };
  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  return (
    <>
      <PageTitle title="Email" />
      <form className="card" onSubmit={submit}>
        <Field label="Template">
          <select className="input" value={template} onChange={(e) => setTemplate(e.target.value)}>
            {Object.entries(NAMES).map(([v, n]) => <option key={v} value={v}>{n}</option>)}
          </select>
        </Field>

        <Field label="Pick from">
          <select className="input" value={role} onChange={(e) => setRole(e.target.value)}>
            {['tester', 'employee', 'admin', 'superadmin', 'visitor'].map((r) => <option key={r}>{r}</option>)}
          </select>
        </Field>
        <button type="button" className="btn btn-outline self-start"
          onClick={() => setPicked([...new Set([...picked, ...shown.map((u) => u.id)])])}>Select all shown</button>
        <div className="max-h-48 overflow-y-auto text-sm">
          {shown.map((u) => (
            <label key={u.id} className="flex gap-2 py-1">
              <input type="checkbox" checked={picked.includes(u.id)} onChange={() => toggle(u.id)} /> {u.fullName} ({u.email})
            </label>
          ))}
        </div>
        <p className="text-sm text-muted">{picked.length} selected
          {picked.length > 0 && <button type="button" className="ml-2 underline" onClick={() => setPicked([])}>Clear</button>}
        </p>
        <Field label="Other email addresses (comma separated)">
          <input className="input" value={others} onChange={(e) => setOthers(e.target.value)} />
        </Field>

        {template === 'onboarding' && <Field label="Password to send"><input className="input" name="password" required /></Field>}
        {template === 'certificate' && (
          <>
            <Field label="Certificate ID"><input className="input" name="certificateId" required /></Field>
            <Field label="Certificate link (optional)"><input className="input" name="link" type="url" /></Field>
          </>
        )}
        {template === 'custom' && (
          <>
            <Field label="Subject"><input className="input" name="subject" required /></Field>
            <Field label="Message"><textarea className="input" name="message" rows={8} required /></Field>
          </>
        )}
        <ErrorText>{error || loadError}</ErrorText>
        {notice && <p role="status" className="text-sm font-semibold">{notice}</p>}
        <button className="btn" disabled={busy || !users}>{busy ? 'Sending…' : 'Send email'}</button>
      </form>
    </>
  );
}
