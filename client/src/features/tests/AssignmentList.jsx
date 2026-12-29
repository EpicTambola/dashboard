import { api } from '../../api/client.js';
import { Badge, ErrorText, More } from '../../components/ui.jsx';
import { useAction } from '../../hooks/useAction.js';
import AwardCertificate from '../certificates/AwardCertificate.jsx';
import DayRow from './DayRow.jsx';

export default function AssignmentList({ assignments, testTitle, onChange }) {
  const { error, run } = useAction();

  const remove = (a) =>
    window.confirm(`Remove ${a.tester.fullName}? Their reports and screenshots for this test are deleted.`) &&
    run(async () => { await api.delete(`/tests/assignments/${a.id}`); await onChange(); });

  return (
    <>
      <ErrorText>{error}</ErrorText>
      {assignments.map((a) => {
        const submitted = a.days.filter((d) => d.status === 'submitted');
        const today = a.days[a.today - 1];
        return (
          <div key={a.id} className="flex flex-col gap-2 border-t border-line pt-3">
            <div className="flex flex-wrap items-center gap-2">
              <strong className="text-sm">{a.tester.fullName}</strong>
              <span className="text-xs text-muted">{submitted.length}/{a.days.length} days · from {a.startDate}</span>
              <Badge>{a.phase}</Badge>
              {a.phase === 'active' && today && (
                <Badge solid={today.status !== 'submitted'}>
                  {today.status === 'submitted' ? 'submitted today' : 'pending today'}
                </Badge>
              )}
            </div>
            <More label="Days and screenshots">
              {a.phase === 'upcoming' && <p className="text-sm text-muted">Starts on {a.startDate}.</p>}
              <div className="divide-y divide-line">
                {a.days.filter((d) => d.status !== 'upcoming').map((d) => (
                  <DayRow key={d.day} assignmentId={a.id} day={d} onChange={onChange} />
                ))}
              </div>
              <button className="btn btn-outline self-start" onClick={() => remove(a)}>Remove tester</button>
            </More>
            <AwardCertificate userId={a.tester.id} defaultTitle={testTitle} />
          </div>
        );
      })}
    </>
  );
}
