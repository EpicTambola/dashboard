import { Award } from 'lucide-react';
import { useState } from 'react';
import { api, uploadFile } from '../../api/client.js';
import { ErrorText, Field } from '../../components/ui.jsx';
import { MAX_IMAGE_BYTES, canManage } from '../../config/constants.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useAction } from '../../hooks/useAction.js';
import { useFetch } from '../../hooks/useFetch.js';

export default function AwardForm({ userId, onUserChange, onDone }) {
  const { user: me } = useAuth();
  const { data: users } = useFetch('/users');
  const { busy, error, run } = useAction();
  const [notice, setNotice] = useState('');
  const people = users?.filter((u) => u.active && canManage(me, u.role)) ?? [];

  const submit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const { title, image, sendEmail } = form.elements;
    const file = image.files[0];
    setNotice('');

    const ok = await run(async () => {
      if (!['image/png', 'image/jpeg'].includes(file.type)) throw new Error('Choose a PNG or JPEG image');
      if (file.size > MAX_IMAGE_BYTES) throw new Error('Image must be 5 MB or smaller');

      const { url, key } = await api.post('/certificates/upload-url', { userId, size: file.size, contentType: file.type });
      await uploadFile(url, file);
      const { emailSent } = await api.post('/certificates', { userId, title: title.value, key, sendEmail: sendEmail.checked });
      setNotice(emailSent === false ? 'Awarded, but the email could not be sent.' : `Certificate awarded${emailSent ? ' and emailed' : ''}.`);
      await onDone();
    });
    if (ok) form.reset();
  };

  return (
    <form className="card" onSubmit={submit}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Person">
          <select className="input" value={userId} onChange={(e) => onUserChange(e.target.value)} required>
            <option value="">Select a person</option>
            {people.map((u) => <option key={u.id} value={u.id}>{u.fullName} ({u.role})</option>)}
          </select>
        </Field>
        <Field label="Certificate title"><input className="input" name="title" maxLength={120} required /></Field>
      </div>
      <Field label="Image (PNG or JPEG, max 5 MB)"><input className="input" name="image" type="file" accept="image/png,image/jpeg" required /></Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="sendEmail" defaultChecked className="size-4 accent-ink" /> Email them a link
      </label>
      <ErrorText>{error}</ErrorText>
      {notice && <p role="status" className="text-sm font-medium">{notice}</p>}
      <button className="btn self-start" disabled={busy}><Award className="size-4" /> {busy ? 'Uploading…' : 'Award'}</button>
    </form>
  );
}
