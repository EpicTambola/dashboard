import { useState } from 'react';
import { api } from '../../api/client.js';
import { ErrorText, Field, More, PageTitle, PasswordInput, formValues } from '../../components/ui.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useAction } from '../../hooks/useAction.js';
import MyCertificates from '../certificates/MyCertificates.jsx';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const details = useAction();
  const security = useAction();
  const [notice, setNotice] = useState('');

  const saveDetails = async (e) => {
    e.preventDefault();
    const values = formValues(e.target);
    setNotice('');
    if (await details.run(async () => setUser(await api.patch('/auth/me', values)))) setNotice('Profile saved.');
  };

  const changePassword = async (e) => {
    e.preventDefault();
    const form = e.target;
    const values = formValues(form);
    setNotice('');
    if (await security.run(() => api.post('/auth/password', values))) {
      form.reset();
      setNotice('Password changed.');
    }
  };

  return (
    <>
      <PageTitle title="Profile" />
      {notice && <p role="status" className="rounded-xl bg-ink px-3 py-2 text-sm font-semibold text-cream">{notice}</p>}

      <form className="card" onSubmit={saveDetails}>
        <div className="flex items-center gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-ink text-lg font-extrabold text-cream">
            {user.fullName[0].toUpperCase()}
          </span>
          <div className="min-w-0">
            <h2>{user.fullName}</h2>
            <p className="text-sm text-muted">{user.email} · {user.role}</p>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Full name"><input className="input" name="fullName" defaultValue={user.fullName} required /></Field>
          <Field label="Phone"><input className="input" name="phone" type="tel" defaultValue={user.phone} /></Field>
        </div>
        <ErrorText>{details.error}</ErrorText>
        <button className="btn self-start" disabled={details.busy}>Save</button>
      </form>

      <MyCertificates />

      <section className="card">
        <More label="Change password">
          <form className="flex flex-col gap-3" onSubmit={changePassword}>
            <Field label="Current password"><PasswordInput name="currentPassword" autoComplete="current-password" required /></Field>
            <Field label="New password"><PasswordInput name="newPassword" autoComplete="new-password" minLength={8} required /></Field>
            <ErrorText>{security.error}</ErrorText>
            <button className="btn self-start" disabled={security.busy}>Change password</button>
          </form>
        </More>
      </section>
    </>
  );
}
