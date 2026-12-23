import { Disclosure, Empty, ErrorText, PageTitle } from '../../components/ui.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import TestCard from './TestCard.jsx';
import TestForm from './TestForm.jsx';

export default function TestsPage() {
  const { data: tests, error, reload } = useFetch('/tests');

  return (
    <>
      <PageTitle title="Testing" />
      <Disclosure title="Create test"><TestForm onDone={reload} /></Disclosure>
      <ErrorText>{error}</ErrorText>
      {tests?.length === 0 && <Empty>No tests yet.</Empty>}
      {tests?.length > 0 && <div className="list">{tests?.map((t) => <TestCard key={t._id} test={t} onChange={reload} />)}</div>}
    </>
  );
}
