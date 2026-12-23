import { Play } from 'lucide-react';
import { useState } from 'react';
import { api } from '../../api/client.js';
import { ErrorText, Rating } from '../../components/ui.jsx';
import { useAction } from '../../hooks/useAction.js';

/** One day's submission, as the admin sees it. */
export default function Report({ day }) {
  const { busy, error, run } = useAction();
  const [url, setUrl] = useState('');
  const { submission } = day;

  const watch = () => run(async () => setUrl((await api.get(`/tests/submissions/${submission.id}/video`)).url));

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-line bg-cream p-3">
      <p className="flex flex-wrap items-center gap-2 text-sm">
        <strong>Day {day.day}</strong> <span className="text-muted">{day.date}</span> <Rating value={submission.rating} />
      </p>
      <p className="text-sm whitespace-pre-wrap">{submission.bug || 'No bug reported'}</p>
      {url ? (
        <video src={url} controls preload="metadata" className="w-full max-w-md rounded-lg bg-ink" />
      ) : (
        <button className="btn btn-outline self-start" disabled={busy} onClick={watch}>
          <Play className="size-4" /> Watch video
        </button>
      )}
      <ErrorText>{error}</ErrorText>
    </div>
  );
}
