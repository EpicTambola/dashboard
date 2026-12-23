import { Upload } from 'lucide-react';
import { useState } from 'react';
import { api, uploadFile } from '../../api/client.js';
import { ErrorText, Field, Progress, StarInput } from '../../components/ui.jsx';
import { MAX_VIDEO_BYTES } from '../../config/constants.js';
import { useAction } from '../../hooks/useAction.js';

export default function DayForm({ assignmentId, onDone }) {
  const [file, setFile] = useState(null);
  const [rating, setRating] = useState(0);
  const [bug, setBug] = useState('');
  const [progress, setProgress] = useState(0);
  const { busy, error, run } = useAction();

  const submit = (e) => {
    e.preventDefault();
    run(async () => {
      if (file.type !== 'video/mp4') throw new Error('Choose an MP4 video');
      if (file.size > MAX_VIDEO_BYTES) throw new Error('Video must be 100 MB or smaller');
      if (!rating) throw new Error('Choose a star rating');

      const base = `/my-tests/${assignmentId}`;
      const { url, key } = await api.post(`${base}/upload-url`, { size: file.size });
      await uploadFile(url, file, setProgress);
      await api.post(`${base}/submissions`, { key, rating, bug });
      await onDone();
    });
  };

  return (
    <form className="flex flex-col gap-3" onSubmit={submit}>
      <Field label="Video (MP4, max 100 MB)">
        <input className="input" type="file" accept="video/mp4" required onChange={(e) => setFile(e.target.files[0])} />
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
