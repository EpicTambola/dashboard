import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { api } from '../../api/client.js';
import { ErrorText } from '../../components/ui.jsx';
import { TEST_TYPES } from '../../config/constants.js';
import { useAction } from '../../hooks/useAction.js';
import { useFetch } from '../../hooks/useFetch.js';
import AssignForm from './AssignForm.jsx';
import AssignmentList from './AssignmentList.jsx';

function Assignments({ test }) {
  const { data, error, reload } = useFetch(`/tests/${test._id}/assignments`);
  if (!data) return <ErrorText>{error}</ErrorText>;
  return (
    <>
      <AssignForm testId={test._id} assigned={data} onDone={reload} />
      <AssignmentList assignments={data} testTitle={test.title} onChange={reload} />
    </>
  );
}

export default function TestCard({ test, onChange }) {
  const [open, setOpen] = useState(false);
  const { busy, error, run } = useAction();

  const remove = () =>
    window.confirm(`Delete "${test.title}" with all its reports and screenshots?`) &&
    run(async () => { await api.delete(`/tests/${test._id}`); await onChange(); });

  return (
    <article className="row">
      <div>
        <h2>{test.title}</h2>
        <p className="text-sm text-muted">{TEST_TYPES[test.type]} · {test.totalDays} days</p>
      </div>
      <div className="flex gap-2">
        <button className="btn" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Close' : 'Manage'}</button>
        <button className="btn btn-outline px-3" disabled={busy} onClick={remove} aria-label="Delete test">
          <Trash2 className="size-4" />
        </button>
      </div>
      <ErrorText>{error}</ErrorText>
      {open && <Assignments test={test} />}
    </article>
  );
}
