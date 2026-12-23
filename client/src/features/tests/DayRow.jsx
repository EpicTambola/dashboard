import { Check, Download, Play, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { api } from '../../api/client.js';
import { ErrorText, Rating } from '../../components/ui.jsx';
import { useAction } from '../../hooks/useAction.js';

const LABELS = { open: 'Not submitted yet', missed: 'Missed' };

/** One tester's day, with everything an admin can do to it. */
export default function DayRow({ assignmentId, day, onChange }) {
  const { busy, error, run } = useAction();
  const [url, setUrl] = useState('');
  const { submission } = day;
  const links = () => api.get(`/tests/submissions/${submission.id}/video`);
  const change = (action) => run(async () => { await action(); await onChange(); });

  const watch = () => run(async () => setUrl((await links()).view));
  const download = () => run(async () => window.location.assign((await links()).download));

  const deleteVideo = () =>
    window.confirm(`Delete the day ${day.day} video for good? Check that your download has finished.`) &&
    change(async () => { await api.delete(`/tests/submissions/${submission.id}/video`); setUrl(''); });

  const mark = () =>
    window.confirm(`Mark day ${day.day} as submitted?`) &&
    change(() => api.post(`/tests/assignments/${assignmentId}/days/${day.day}`));

  const undo = () => change(() => api.delete(`/tests/submissions/${submission.id}/mark`));

  return (
    <div className="flex flex-col gap-2 py-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span><strong>Day {day.day}</strong> <span className="text-muted">{day.date}</span></span>
        {!submission && <span className="text-muted">{LABELS[day.status]}</span>}
        {submission?.manual && <span className="text-muted">Marked by admin</span>}
        {submission && !submission.manual && <Rating value={submission.rating} />}
      </div>
      {submission?.bug && <p className="text-sm whitespace-pre-wrap">{submission.bug}</p>}
      {url && <video src={url} controls preload="metadata" className="w-full max-w-md rounded-lg bg-ink" />}

      <div className="flex flex-wrap items-center gap-2">
        {!submission && (
          <button className="btn btn-outline" disabled={busy} onClick={mark}><Check className="size-4" /> Mark as submitted</button>
        )}
        {submission?.manual && <button className="btn btn-outline" disabled={busy} onClick={undo}>Undo</button>}
        {submission?.hasVideo && (
          <>
            <button className="btn btn-outline" disabled={busy} onClick={watch}><Play className="size-4" /> Watch</button>
            <button className="btn" disabled={busy} onClick={download}><Download className="size-4" /> Download</button>
            <button className="btn btn-outline" disabled={busy} onClick={deleteVideo}><Trash2 className="size-4" /> Delete video</button>
          </>
        )}
        {submission && !submission.manual && !submission.hasVideo && <span className="text-sm text-muted">Video deleted</span>}
      </div>
      <ErrorText>{error}</ErrorText>
    </div>
  );
}
