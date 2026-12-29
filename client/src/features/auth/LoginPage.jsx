import Brand from '../../components/Brand.jsx';
import { ErrorText, Field, PasswordInput, formValues } from '../../components/ui.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useAction } from '../../hooks/useAction.js';

export default function LoginPage() {
  const { login } = useAuth();
  const { busy, error, run } = useAction();

  const submit = (e) => {
    e.preventDefault();
    const credentials = formValues(e.target);
    run(() => login(credentials));
  };

  return (
    <main className="flex min-h-svh flex-col md:flex-row">
      <section className="flex flex-col justify-center gap-2 bg-ink px-6 py-8 text-white md:w-2/5 md:px-10">
        <Brand />
        <p className="max-w-xs text-sm text-white/60">Tasks, game testing and certificates in one place.</p>
      </section>
      <div className="flex flex-1 items-center justify-center px-4 py-8">
      <form className="card w-full max-w-sm p-6" onSubmit={submit}>
        <div className="text-center">
          <h1>Log in</h1>
          <p className="text-sm text-muted">Use the account your admin gave you</p>
        </div>
        <Field label="Email"><input className="input" name="email" type="email" autoComplete="username" required /></Field>
        <Field label="Password"><PasswordInput name="password" autoComplete="current-password" required /></Field>
        <ErrorText>{error}</ErrorText>
        <button className="btn" disabled={busy}>
          {busy ? 'Logging in…' : 'Log in'}
        </button>
      </form>
      </div>
    </main>
  );
}
