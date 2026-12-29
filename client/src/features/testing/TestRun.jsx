import { CircleCheck, CircleX, Lock } from 'lucide-react';
import { Badge, Progress, Rating } from '../../components/ui.jsx';
import DayForm from './DayForm.jsx';

const STATES = {
  submitted: { label: 'Submitted', icon: CircleCheck },
  open: { label: 'Today' },
  missed: { label: 'Missed', icon: CircleX },
  upcoming: { label: 'Locked', icon: Lock },
};

/** One assigned test with a block for every day. */
export default function TestRun({ run, onChange }) {
  const done = run.days.filter((d) => d.status === 'submitted').length;

  return (
    <article className="card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2>{run.title}</h2>
        <Badge solid={!run.submittedToday}>
          {run.submittedToday ? `Day ${run.today} submitted` : `Day ${run.today} not submitted`}
        </Badge>
      </div>
      {run.description && <p className="text-sm whitespace-pre-wrap text-muted">{run.description}</p>}
      <div className="flex items-center gap-2 text-xs font-semibold">
        <Progress value={done} max={run.totalDays} label="Days submitted" />
        <span className="shrink-0">{done}/{run.totalDays} days</span>
      </div>

      {run.days.map((d) => {
        const { label, icon: Icon } = STATES[d.status];
        const open = d.status === 'open';
        return (
          <section key={d.day}
            className={`flex flex-col gap-3 rounded-xl border p-3 ${open ? 'border-ink bg-white' : 'border-line bg-cream'} ${d.status === 'upcoming' ? 'opacity-60' : ''}`}>
            <div className="flex items-center justify-between gap-2 text-sm">
              <span><strong>Day {d.day}</strong> <span className="text-muted">{d.date}</span></span>
              <span className="flex items-center gap-1 text-xs font-semibold">{Icon && <Icon className="size-4" />} {label}</span>
            </div>
            {open && <DayForm assignmentId={run.id} onDone={onChange} />}
            {d.submission && (
              <>
                {d.submission.manual
                  ? <p className="text-sm text-muted">Marked as submitted by admin</p>
                  : <Rating value={d.submission.rating} />}
                <p className="text-sm font-semibold">{d.submission.approved ? 'Approved' : 'Waiting for approval'}</p>
                {d.submission.bug && <p className="text-sm whitespace-pre-wrap text-muted">{d.submission.bug}</p>}
              </>
            )}
          </section>
        );
      })}
    </article>
  );
}
