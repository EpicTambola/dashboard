import { api } from '../../api/client.js';
import { ErrorText, Field, formValues } from '../../components/ui.jsx';
import { canManage } from '../../config/constants.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useAction } from '../../hooks/useAction.js';
import { useFetch } from '../../hooks/useFetch.js';

export default function TaskForm({ onDone }) {
  const { user } = useAuth();
  const { data: users } = useFetch('/users');
  const { busy, error, run } = useAction();
  const assignees = users?.filter((u) =>
    u.active && ['superadmin', 'admin', 'employee'].includes(u.role) && (u.id === user.id || canManage(user, u.role))) ?? [];

  const submit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const values = formValues(form);
    if (await run(() => api.post('/tasks', values))) {
      form.reset();
      onDone();
    }
  };

  return (
    <form className="flex flex-col gap-3" onSubmit={submit}>
      <Field label="Title"><input className="input" name="title" maxLength={200} required /></Field>
      <Field label="Description"><textarea className="input" name="description" rows={3} maxLength={5000} /></Field>
      <Field label="Assign to">
        <select className="input" name="assignee" required defaultValue="">
          <option value="" disabled>Select a person</option>
          {assignees.map((u) => <option key={u.id} value={u.id}>{u.fullName}{u.id === user.id ? ' (me)' : ''}</option>)}
        </select>
      </Field>
      <ErrorText>{error}</ErrorText>
      <button className="btn self-start" disabled={busy}>Add task</button>
    </form>
  );
}
