import { Eye, Send } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import { ErrorText, Field, Options, PageTitle } from '../../components/ui.jsx';
import { EMAIL_TEMPLATES } from '../../config/constants.js';
import { useAction } from '../../hooks/useAction.js';
import { useFetch } from '../../hooks/useFetch.js';
import Recipients from './Recipients.jsx';

const STORAGE_KEY = 'email-sender';
const savedSender = () => {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {}; } catch { return {}; }
};

export default function EmailPage() {
  const { data: users, error: usersError, reload } = useFetch('/email/recipients');
  const { data: senders } = useFetch('/email/senders');
  const [template, setTemplate] = useState('custom');
  const [selected, setSelected] = useState([]);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [from, setFrom] = useState(() => ({ fromName: 'EpicTambola', fromEmail: '', ...savedSender() }));
  const [preview, setPreview] = useState(null);
  const [notice, setNotice] = useState('');
  const { busy, error, run } = useAction();
  const automatic = template === 'approval';

  // Fill the server's default sender if none was used before.
  useEffect(() => {
    if (senders) setFrom((f) => (f.fromEmail ? f : { ...f, fromEmail: senders.default.email }));
  }, [senders]);

  const changeTemplate = (value) => { setTemplate(value); setSelected([]); setPreview(null); setNotice(''); };
  const showPreview = () => run(async () => setPreview(await api.post('/email/preview', { template, subject, message })));

  const send = (e) => {
    e.preventDefault();
    const warning = template === 'onboarding' ? ' Each person gets a NEW password and is logged out.' : '';
    if (!selected.length) return run(() => { throw new Error('Choose at least one person'); });
    if (!window.confirm(`Send to ${selected.length} ${selected.length === 1 ? 'person' : 'people'}?${warning}`)) return;
    setNotice('');
    run(async () => {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(from)); } catch { /* storage may be unavailable */ }
      const { sent, skipped } = await api.post('/email/send', { template, subject, message, userIds: selected, ...from });
      setNotice(`Sent to ${sent}.${skipped ? ` Skipped ${skipped}.` : ''}`);
      setSelected([]);
      reload();
    });
  };

  return (
    <>
      <PageTitle title="Email" />
      <form className="card" onSubmit={send}>
        <Field label="Template">
          <select className="input" value={template} onChange={(e) => changeTemplate(e.target.value)}>
            <Options items={EMAIL_TEMPLATES} />
          </select>
        </Field>

        {!automatic && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="From name">
              <input className="input" value={from.fromName} maxLength={70} required
                onChange={(e) => setFrom({ ...from, fromName: e.target.value })} />
            </Field>
            <Field label="From email">
              <input className="input" type="email" list="senders" value={from.fromEmail} required
                onChange={(e) => setFrom({ ...from, fromEmail: e.target.value })} />
              <datalist id="senders">{senders?.senders.map((s) => <option key={s.email} value={s.email}>{s.name}</option>)}</datalist>
            </Field>
          </div>
        )}
        {!automatic && <p className="text-xs text-muted">The from address must be verified in Brevo.</p>}

        {template === 'custom' && (
          <>
            <Field label="Subject"><input className="input" value={subject} maxLength={150} required onChange={(e) => setSubject(e.target.value)} /></Field>
            <Field label="Message">
              <textarea className="input" rows={6} value={message} maxLength={10000} required onChange={(e) => setMessage(e.target.value)} />
            </Field>
          </>
        )}
        {template === 'onboarding' && <p className="text-sm">A new temporary password is created and emailed to each person.</p>}
        {automatic && <p className="text-sm">This is sent by itself when you approve a tester's day.</p>}

        {!automatic && users && <Recipients users={users} template={template} selected={selected} onChange={setSelected} />}

        <ErrorText>{usersError || error}</ErrorText>
        {notice && <p role="status" className="text-sm font-medium">{notice}</p>}
        <div className="flex gap-2">
          {!automatic && <button className="btn" disabled={busy}><Send className="size-4" /> Send</button>}
          <button type="button" className="btn btn-outline" disabled={busy} onClick={showPreview}><Eye className="size-4" /> Preview</button>
        </div>
      </form>

      {preview && (
        <section className="card">
          <h2>{preview.subject}</h2>
          <iframe title="Email preview" sandbox="" srcDoc={preview.html} className="h-96 w-full rounded-xl border border-line" />
        </section>
      )}
    </>
  );
}
