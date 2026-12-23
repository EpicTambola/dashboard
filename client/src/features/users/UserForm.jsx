import { api } from '../../api/client.js';
import { ErrorText, Field, PasswordInput, formValues } from '../../components/ui.jsx';
import { ROLES } from '../../config/constants.js';
import { useAction } from '../../hooks/useAction.js';

/** Creates a user, or edits one when `user` is given. */
export default function UserForm({ user, onDone, onCancel }) {
  const { busy, error, run } = useAction();

  const submit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const values = formValues(form);
    if (!values.password) delete values.password;
    const ok = await run(() => (user ? api.patch(`/users/${user.id}`, values) : api.post('/users', values)));
    if (ok) {
      form.reset();
      onDone();
    }
  };

  return (
    <form className="flex flex-col gap-3" onSubmit={submit}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Full name"><input className="input" name="fullName" defaultValue={user?.fullName} required /></Field>
        <Field label="Email"><input className="input" name="email" type="email" defaultValue={user?.email} autoComplete="off" required /></Field>
        <Field label={user ? 'New password (optional)' : 'Password'}>
          <PasswordInput name="password" minLength={8} autoComplete="new-password" required={!user} />
        </Field>
        <Field label="Role">
          <select className="input" name="role" defaultValue={user?.role ?? 'employee'}>
            {ROLES.map((r) => <option key={r}>{r}</option>)}
          </select>
        </Field>
        <Field label="Phone (optional)"><input className="input" name="phone" type="tel" defaultValue={user?.phone} /></Field>
      </div>
      <ErrorText>{error}</ErrorText>
      <div className="flex gap-2">
        <button className="btn" disabled={busy}>{user ? 'Save' : 'Add user'}</button>
        {user && <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
