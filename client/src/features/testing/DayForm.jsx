import { Upload } from 'lucide-react';
import { useState } from 'react';
import { api, uploadFile } from '../../api/client.js';
import { ErrorText, Field, Progress, StarInput } from '../../components/ui.jsx';
import { MAX_IMAGE_BYTES, MAX_SCREENSHOTS } from '../../config/constants.js';
import { useAction } from '../../hooks/useAction.js';

export default function DayForm({ assignmentId, onDone }) {
  const [files, setFiles] = useState([]);
  const [rating, setRating] = useState(0);
  const [bug, setBug] = useState('');
  const [progress, setProgress] = useState(0);
  const { busy, error, run } = useAction();

  const submit = (e) => {
    e.preventDefault();
    run(async () => {
      if (!files.length || files.length > MAX_SCREENSHOTS) throw new Error('Choose 1 to 3 screenshots');
      if (files.some((f) => !['image/png', 'image/jpeg', 'image/webp'].includes(f.type))) throw new Error('Only PNG, JPEG or WebP images');
      if (files.some((f) => f.size > MAX_IMAGE_BYTES)) throw new Error('Each image must be 5 MB or smaller');
      if (!rating) throw new Error('Choose a star rating');

      const base = `/my-tests/${assignmentId}`;
      const keys = [];
      for (const [i, file] of files.entries()) {
        const { url, key } = await api.post(`${base}/upload-url`, { size: file.size, contentType: file.type });
        await uploadFile(url, file, (p) => setProgress(Math.round((i * 100 + p) / files.length)));
        keys.push(key);
      }
      await api.post(`${base}/submissions`, { keys, rating, bug });
      await onDone();
    });
  };

  return (
    <form className="flex flex-col gap-3" onSubmit={submit}>
      <Field label="Screenshots (up to 3, max 5 MB each)">
        <input className="input" type="file" accept="image/png,image/jpeg,image/webp" multiple required
          onChange={(e) => setFiles([...e.target.files])} />
      </Field>
      <div className="text-sm font-semibold">
        Your experience
        <StarInput value={rating} onChange={setRating} />
      </div>
      <Field label="Bugs found">
        <textarea className="input" rows={4} maxLength={5000} placeholder="What went wrong? Leave empty if nothing."
          value={bug} onChange={(e) => setBug(e.target.value)} />
      </Field>
      {busy && <Progress value={progress} max={100} label="Upload progress" />}
      <ErrorText>{error}</ErrorText>
      <button className="btn" disabled={busy}>
        <Upload className="size-4" /> {busy ? `Submitting… ${progress}%` : 'Submit today'}
      </button>
    </form>
  );
}
