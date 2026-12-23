import { Award } from 'lucide-react';
import { useState } from 'react';
import { api, uploadFile } from '../../api/client.js';
import { ErrorText, Field } from '../../components/ui.jsx';
import { MAX_IMAGE_BYTES } from '../../config/constants.js';
import { useAction } from '../../hooks/useAction.js';
import { useFetch } from '../../hooks/useFetch.js';
import CertificateCard from './CertificateCard.jsx';

function Panel({ userId, defaultTitle }) {
  const { data, error: loadError, reload } = useFetch(`/certificates/user/${userId}`);
  const { busy, error, run } = useAction();
  const [done, setDone] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const title = form.elements.title.value;
    const file = form.elements.image.files[0];
    setDone(false);

    const ok = await run(async () => {
      if (!['image/png', 'image/jpeg'].includes(file.type)) throw new Error('Choose a PNG or JPEG image');
      if (file.size > MAX_IMAGE_BYTES) throw new Error('Image must be 5 MB or smaller');

      const { url, key } = await api.post('/certificates/upload-url', { userId, size: file.size, contentType: file.type });
      await uploadFile(url, file);
      await api.post('/certificates', { userId, title, key });
      await reload();
    });
    if (ok) {
      form.reset();
      setDone(true);
    }
  };

  const remove = (c) =>
    window.confirm(`Delete "${c.title}"?`) && run(async () => { await api.delete(`/certificates/${c.id}`); await reload(); });

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-line bg-cream p-3">
      <form className="flex flex-col gap-3" onSubmit={submit}>
        <Field label="Certificate title"><input className="input" name="title" defaultValue={defaultTitle} maxLength={120} required /></Field>
        <Field label="Image (PNG or JPEG, max 5 MB)"><input className="input" name="image" type="file" accept="image/png,image/jpeg" required /></Field>
        <ErrorText>{error || loadError}</ErrorText>
        {done && <p role="status" className="text-sm font-semibold">Certificate awarded.</p>}
        <button className="btn self-start" disabled={busy}>{busy ? 'Uploading…' : 'Award'}</button>
      </form>
      {data?.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {data.map((c) => <CertificateCard key={c.id} certificate={c} onDelete={() => remove(c)} />)}
        </div>
      )}
    </div>
  );
}

/** Button that opens the certificate panel. Reused on Users, Tasks and Testing. */
export default function AwardCertificate({ userId, defaultTitle = '' }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <button type="button" className="btn btn-outline self-start" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Award className="size-4" /> {open ? 'Close' : 'Certificate'}
      </button>
      {open && <Panel userId={userId} defaultTitle={defaultTitle} />}
    </div>
  );
}
