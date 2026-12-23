import { api } from '../../api/client.js';
import { ErrorText, Field, Options, formValues } from '../../components/ui.jsx';
import { TEST_TYPES } from '../../config/constants.js';
import { useAction } from '../../hooks/useAction.js';

export default function TestForm({ onDone }) {
  const { busy, error, run } = useAction();

  const submit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const values = formValues(form);
    if (await run(() => api.post('/tests', values))) {
      form.reset();
      onDone();
    }
  };

  return (
    <form className="flex flex-col gap-3" onSubmit={submit}>
      <Field label="Title"><input className="input" name="title" maxLength={200} required /></Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Type"><select className="input" name="type"><Options items={TEST_TYPES} /></select></Field>
        <Field label="Total consecutive days">
          <input className="input" name="totalDays" inputMode="numeric" pattern="[0-9]+" placeholder="e.g. 14" title="A whole number" required />
        </Field>
      </div>
      <Field label="Instructions"><textarea className="input" name="description" rows={3} maxLength={5000} /></Field>
      <ErrorText>{error}</ErrorText>
      <button className="btn self-start" disabled={busy}>Create test</button>
    </form>
  );
}
