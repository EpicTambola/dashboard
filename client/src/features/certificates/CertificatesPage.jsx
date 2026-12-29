import { useState } from 'react';
import { api } from '../../api/client.js';
import { Empty, ErrorText, PageTitle } from '../../components/ui.jsx';
import { useAction } from '../../hooks/useAction.js';
import { useFetch } from '../../hooks/useFetch.js';
import AwardForm from './AwardForm.jsx';
import CertificateCard from './CertificateCard.jsx';

export default function CertificatesPage() {
  const [userId, setUserId] = useState('');
  const { data, error, reload } = useFetch(`/certificates${userId ? `?userId=${userId}` : ''}`);
  const action = useAction();

  const remove = (c) =>
    window.confirm(`Delete "${c.title}"?`) && action.run(async () => { await api.delete(`/certificates/${c.id}`); await reload(); });

  return (
    <>
      <PageTitle title="Certificates" />
      <AwardForm userId={userId} onUserChange={setUserId} onDone={reload} />
      <h2>{userId ? 'Their certificates' : 'Recently awarded'}</h2>
      <ErrorText>{error || action.error}</ErrorText>
      {data?.length === 0 && <Empty>No certificates yet.</Empty>}
      <div className="grid gap-3 sm:grid-cols-2">
        {data?.map((c) => (
          <CertificateCard key={c.id} certificate={c} onDelete={c.canDelete ? () => remove(c) : undefined} />
        ))}
      </div>
    </>
  );
}
