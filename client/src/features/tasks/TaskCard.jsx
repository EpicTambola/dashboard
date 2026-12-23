import { Trash2 } from 'lucide-react';
import { api } from '../../api/client.js';
import { ErrorText, More, Options, formValues } from '../../components/ui.jsx';
import { TASK_STATUSES } from '../../config/constants.js';
import { useAction } from '../../hooks/useAction.js';
import AwardCertificate from '../certificates/AwardCertificate.jsx';

export default function TaskCard({ task, canManage, onChange }) {
  const { busy, error, run } = useAction();
  const update = (action) => run(async () => { await action(); await onChange(); });

  const comment = async (e) => {
    e.preventDefault();
    const form = e.target;
    const values = formValues(form);
    if (await update(() => api.post(`/tasks/${task._id}/comments`, values))) form.reset();
  };

  const remove = () => window.confirm(`Delete "${task.title}"?`) && update(() => api.delete(`/tasks/${task._id}`));

  return (
    <article className="row">
      <div>
        <h2>{task.title}</h2>
        <p className="text-sm text-muted">Assigned to {task.assignee?.fullName ?? 'unknown'}</p>
      </div>
      {task.description && <p className="text-sm whitespace-pre-wrap">{task.description}</p>}

      <div className="flex gap-2">
        <select className="input sm:w-48" aria-label="Status" value={task.status} disabled={busy}
          onChange={(e) => update(() => api.patch(`/tasks/${task._id}/status`, { status: e.target.value }))}>
          <Options items={TASK_STATUSES} />
        </select>
        {canManage && (
          <button className="btn btn-outline px-3" disabled={busy} onClick={remove} aria-label="Delete task">
            <Trash2 className="size-4" />
          </button>
        )}
      </div>

      {canManage && task.status === 'done' && task.assignee && (
        <AwardCertificate userId={task.assignee.id} defaultTitle={task.title} />
      )}

      <More label={`Comments (${task.comments.length})`}>
        {task.comments.map((c) => (
          <div key={c._id} className="rounded-xl border border-line bg-cream p-3 text-sm">
            <p><strong>{c.author?.fullName}</strong> <span className="text-xs text-muted">{new Date(c.createdAt).toLocaleString()}</span></p>
            <p className="whitespace-pre-wrap">{c.text}</p>
          </div>
        ))}
        <form className="flex gap-2" onSubmit={comment}>
          <input className="input min-w-0 flex-1" name="text" aria-label="Comment" placeholder="Write a comment" maxLength={2000} required />
          <button className="btn" disabled={busy}>Post</button>
        </form>
      </More>
      <ErrorText>{error}</ErrorText>
    </article>
  );
}
