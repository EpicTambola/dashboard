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
    <main className="flex min-h-svh flex-col items-center justify-center gap-5 px-4 py-8">
      <Brand />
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
    </main>
  );
}
