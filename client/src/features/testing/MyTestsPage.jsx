import { Empty, ErrorText, PageTitle } from '../../components/ui.jsx';
import { TEST_TYPES } from '../../config/constants.js';
import { useFetch } from '../../hooks/useFetch.js';
import TestRun from './TestRun.jsx';

export default function MyTestsPage() {
  const { data, error, reload } = useFetch('/my-tests');

  return (
    <>
      <PageTitle title="My tests" />
      <ErrorText>{error}</ErrorText>
      {data && Object.entries(TEST_TYPES).map(([type, label]) => {
        const runs = data.filter((r) => r.type === type);
        return (
          <section key={type} className="flex flex-col gap-3">
            <h2 className="text-muted">{label}</h2>
            {runs.length === 0 && <Empty>Nothing assigned right now.</Empty>}
            {runs.map((r) => <TestRun key={r.id} run={r} onChange={reload} />)}
          </section>
        );
      })}
    </>
  );
}
