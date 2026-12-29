import { ImagePlus, Upload, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api, uploadFile } from '../../api/client.js';
import { ErrorText, Field, Progress, StarInput } from '../../components/ui.jsx';
import { IMAGE_TYPES, MAX_IMAGE_BYTES, MAX_SCREENSHOTS } from '../../config/constants.js';
import { useAction } from '../../hooks/useAction.js';

function Preview({ file, onRemove }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);

  return (
    <div className="relative">
      {url && <img src={url} alt={file.name} className="aspect-square w-full rounded-xl bg-canvas object-contain" />}
      <button type="button" onClick={onRemove} aria-label={`Remove ${file.name}`}
        className="absolute top-1 right-1 rounded-full bg-ink p-1 text-white"><X className="size-3" /></button>
    </div>
  );
}

export default function DayForm({ assignmentId, onDone }) {
  const [files, setFiles] = useState([]);
  const [rating, setRating] = useState(0);
  const [bug, setBug] = useState('');
  const [progress, setProgress] = useState(0);
  const { busy, error, run } = useAction();
  const [fileError, setFileError] = useState('');

  const add = (e) => {
    const picked = [...e.target.files];
    e.target.value = '';
    const good = picked.filter((f) => IMAGE_TYPES.includes(f.type) && f.size <= MAX_IMAGE_BYTES);
    const tooMany = files.length + good.length > MAX_SCREENSHOTS;
    setFileError(good.length < picked.length ? 'Only PNG, JPG, WEBP or GIF images up to 5 MB each.'
      : tooMany ? `You can add up to ${MAX_SCREENSHOTS} screenshots.` : '');
    setFiles([...files, ...good].slice(0, MAX_SCREENSHOTS));
  };

  const submit = (e) => {
    e.preventDefault();
    run(async () => {
      if (!files.length) throw new Error('Add at least one screenshot');
      if (!rating) throw new Error('Choose a star rating');

      const base = `/my-tests/${assignmentId}`;
      const targets = await api.post(`${base}/upload-urls`, { files: files.map((f) => ({ contentType: f.type, size: f.size })) });
      for (const [i, target] of targets.entries()) {
        await uploadFile(target.url, files[i], (p) => setProgress(Math.round((i * 100 + p) / files.length)));
      }
      await api.post(`${base}/submissions`, { keys: targets.map((t) => t.key), rating, bug });
      await onDone();
    });
  };

  return (
    <form className="flex flex-col gap-3" onSubmit={submit}>
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium">Screenshots (up to {MAX_SCREENSHOTS}, 5 MB each)</span>
        <div className="grid grid-cols-3 gap-2">
          {files.map((file, i) => (
            <Preview key={`${file.name}-${i}`} file={file} onRemove={() => setFiles(files.filter((_, n) => n !== i))} />
          ))}
          {files.length < MAX_SCREENSHOTS && (
            <label className="grid aspect-square cursor-pointer place-items-center rounded-xl border border-dashed border-line text-muted focus-within:border-ink hover:border-ink">
              <ImagePlus className="size-6" />
              <input type="file" accept={IMAGE_TYPES.join(',')} multiple onChange={add} className="sr-only" aria-label="Add screenshots" />
            </label>
          )}
        </div>
      </div>
      <div className="text-sm font-medium">
        Your experience
        <StarInput value={rating} onChange={setRating} />
      </div>
      <Field label="Bugs found">
        <textarea className="input" rows={4} maxLength={5000} placeholder="What went wrong? Leave empty if nothing."
          value={bug} onChange={(e) => setBug(e.target.value)} />
      </Field>
      {busy && <Progress value={progress} max={100} label="Upload progress" />}
      <ErrorText>{fileError || error}</ErrorText>
      <button className="btn" disabled={busy}>
        <Upload className="size-4" /> {busy ? `Submitting… ${progress}%` : 'Submit today'}
      </button>
    </form>
  );
}
