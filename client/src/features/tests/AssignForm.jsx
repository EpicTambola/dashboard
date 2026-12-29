import { api } from '../../api/client.js';
import { ErrorText, Field } from '../../components/ui.jsx';
import { useAction } from '../../hooks/useAction.js';
import { useFetch } from '../../hooks/useFetch.js';

const todayLocal = () => new Date().toLocaleDateString('en-CA');

export default function AssignForm({ testId, assigned, onDone }) {
  const { data: users } = useFetch('/users');
  const { busy, error, run } = useAction();
  const taken = new Set(assigned.map((a) => a.tester.id));
  const testers = users?.filter((u) => u.role === 'tester' && u.active && !taken.has(u.id)) ?? [];

  const submit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const data = new FormData(form);
    const body = { testerIds: data.getAll('testerIds'), startDate: data.get('startDate') };
    if (await run(() => api.post(`/tests/${testId}/assignments`, body))) {
      form.reset();
      onDone();
    }
  };

  if (users && testers.length === 0) return <p className="text-sm text-muted">No more testers to assign.</p>;

  return (
    <form className="flex flex-col gap-3" onSubmit={submit}>
      <fieldset className="flex flex-wrap gap-2">
        <legend className="mb-1 text-sm font-semibold">Assign testers</legend>
        {testers.map((t) => (
          <label key={t.id} className="flex cursor-pointer items-center gap-2 rounded-full border border-line bg-canvas px-3 py-1.5 text-sm has-checked:border-ink has-checked:bg-ink has-checked:text-white">
            <input type="checkbox" name="testerIds" value={t.id} className="accent-ink" /> {t.fullName}
          </label>
        ))}
      </fieldset>
      <div className="flex flex-wrap items-end gap-2">
        <Field label="Start date"><input className="input" name="startDate" type="date" min={todayLocal()} defaultValue={todayLocal()} required /></Field>
        <button className="btn" disabled={busy}>Assign</button>
      </div>
      <ErrorText>{error}</ErrorText>
    </form>
  );
}
