import { Check, Image } from 'lucide-react';
import { useState } from 'react';
import { api } from '../../api/client.js';
import { ErrorText, Rating } from '../../components/ui.jsx';
import { useAction } from '../../hooks/useAction.js';

const LABELS = { open: 'Not submitted yet', missed: 'Missed' };

/** One tester's day, with everything an admin can do to it. */
export default function DayRow({ assignmentId, day, onChange }) {
  const { busy, error, run } = useAction();
  const [urls, setUrls] = useState([]);
  const { submission } = day;
  const view = () => run(async () => setUrls(await api.get(`/tests/submissions/${submission.id}/images`)));
  const approve = () => change(() => api.post(`/tests/submissions/${submission.id}/approve`));
  const unapprove = () => change(() => api.delete(`/tests/submissions/${submission.id}/approve`));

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
      <div className="flex flex-wrap gap-2">
        {urls.map((u, i) => (
          <a key={u} href={u} target="_blank" rel="noreferrer">
            <img src={u} alt={`Day ${day.day} screenshot ${i + 1}`} className="h-40 rounded-lg border border-line" />
          </a>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {!submission && (
          <button className="btn btn-outline" disabled={busy} onClick={mark}><Check className="size-4" /> Mark as submitted</button>
        )}
        {submission?.manual && <button className="btn btn-outline" disabled={busy} onClick={undo}>Undo</button>}
        {submission?.images > 0 && (
          <button className="btn btn-outline" disabled={busy} onClick={view}><Image className="size-4" /> View screenshots ({submission.images})</button>
        )}
        {submission && !submission.approved && (
          <button className="btn" disabled={busy} onClick={approve}><Check className="size-4" /> Approve day</button>
        )}
        {submission?.approved && (
          <>
            <strong className="text-sm">Approved</strong>
            <button className="btn btn-outline" disabled={busy} onClick={unapprove}>Undo approval</button>
          </>
        )}
      </div>
      <ErrorText>{error}</ErrorText>
    </div>
  );
}
