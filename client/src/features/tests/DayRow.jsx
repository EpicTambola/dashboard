import { Check, Download, Eye } from 'lucide-react';
import { useState } from 'react';
import { api } from '../../api/client.js';
import { Badge, ErrorText, Rating } from '../../components/ui.jsx';
import { useAction } from '../../hooks/useAction.js';
import { downloadAll } from '../../utils/download.js';

const LABELS = { open: 'Not submitted yet', missed: 'Missed' };

/** One tester's day, with everything an admin can do to it. */
export default function DayRow({ assignmentId, day, onChange }) {
  const { busy, error, run } = useAction();
  const [images, setImages] = useState(null);
  const [notice, setNotice] = useState('');
  const { submission } = day;
  const fetchImages = () => api.get(`/tests/submissions/${submission.id}/images`);

  const view = () => run(async () => setImages(await fetchImages()));
  const download = () => run(async () => downloadAll((await fetchImages()).map((i) => i.download)));

  /** Approving and marking both email the tester. */
  const decide = (question, url) =>
    window.confirm(question) &&
    run(async () => {
      const { emailSent } = await api.post(url);
      if (!emailSent) setNotice('Saved, but the tester could not be emailed.');
      setImages(null);
      await onChange();
    });

  const approve = () => decide(
    `Approve day ${day.day}? Its screenshots are deleted for good, so download any you want to keep first.`,
    `/tests/submissions/${submission.id}/approve`,
  );
  const mark = () => decide(`Mark day ${day.day} as submitted and approved?`, `/tests/assignments/${assignmentId}/days/${day.day}`);
  const undo = () => run(async () => { await api.delete(`/tests/submissions/${submission.id}/mark`); await onChange(); });

  return (
    <div className="flex flex-col gap-2 py-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span><strong>Day {day.day}</strong> <span className="text-muted">{day.date}</span></span>
        {!submission && <span className="text-muted">{LABELS[day.status]}</span>}
        {submission && (
          <span className="flex items-center gap-2">
            {submission.manual ? <span className="text-muted">Marked by admin</span> : <Rating value={submission.rating} />}
            <Badge solid={submission.approved}>{submission.approved ? 'Approved' : 'Pending'}</Badge>
          </span>
        )}
      </div>
      {submission?.bug && <p className="text-sm whitespace-pre-wrap">{submission.bug}</p>}

      {images && (
        <div className="grid grid-cols-3 gap-2">
          {images.map((image) => (
            <figure key={image.name} className="flex flex-col gap-1">
              <a href={image.view} target="_blank" rel="noreferrer">
                <img src={image.view} alt={image.name} className="aspect-square w-full rounded-xl bg-canvas object-contain" />
              </a>
              <a href={image.download} className="flex items-center justify-center gap-1 text-xs font-medium">
                <Download className="size-3" /> Save
              </a>
            </figure>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 empty:hidden">
        {!submission && (
          <button className="btn btn-outline" disabled={busy} onClick={mark}><Check className="size-4" /> Mark as submitted</button>
        )}
        {submission?.manual && <button className="btn btn-outline" disabled={busy} onClick={undo}>Undo</button>}
        {submission?.imageCount > 0 && (
          <>
            <button className="btn btn-outline" disabled={busy} onClick={view}><Eye className="size-4" /> View ({submission.imageCount})</button>
            <button className="btn btn-outline" disabled={busy} onClick={download}><Download className="size-4" /> Download</button>
          </>
        )}
        {submission && !submission.approved && (
          <button className="btn" disabled={busy} onClick={approve}><Check className="size-4" /> Approve</button>
        )}
      </div>
      {notice && <p role="status" className="text-sm font-medium">{notice}</p>}
      <ErrorText>{error}</ErrorText>
    </div>
  );
}
