import { useState } from 'react';
import { api } from '../../api/client.js';
import { ErrorText, Field, PasswordInput, formValues } from '../../components/ui.jsx';
import { manageableRoles } from '../../config/constants.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useAction } from '../../hooks/useAction.js';

/** Creates a user, or edits one when `user` is given. */
export default function UserForm({ user, onDone, onCancel }) {
  const { busy, error, run } = useAction();
  const { user: me } = useAuth();
  const [notice, setNotice] = useState('');
  const roles = user?.id === me.id ? [me.role] : manageableRoles(me);

  const submit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const values = formValues(form);
    if (!values.password) delete values.password;
    setNotice('');
    const ok = await run(async () => {
      if (user) return api.patch(`/users/${user.id}`, values);
      const { emailSent } = await api.post('/users', { ...values, sendEmail: values.sendEmail === 'on' });
      setNotice(emailSent === false ? 'User added, but the email could not be sent.' : `User added${emailSent ? ' and emailed' : ''}.`);
    });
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
            {roles.map((r) => <option key={r}>{r}</option>)}
          </select>
        </Field>
        <Field label="Phone (optional)"><input className="input" name="phone" type="tel" defaultValue={user?.phone} /></Field>
      </div>
      {!user && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="sendEmail" className="size-4 accent-ink" />
          Email them their login details (optional)
        </label>
      )}
      <ErrorText>{error}</ErrorText>
      {notice && <p role="status" className="text-sm font-medium">{notice}</p>}
      <div className="flex gap-2">
        <button className="btn" disabled={busy}>{user ? 'Save' : 'Add user'}</button>
        {user && <button type="button" className="btn btn-outline" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
