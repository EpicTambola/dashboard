import { Award } from 'lucide-react';
import { Empty, ErrorText } from '../../components/ui.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import CertificateCard from './CertificateCard.jsx';

export default function MyCertificates() {
  const { data, error } = useFetch('/certificates/mine');

  return (
    <section className="card">
      <h2 className="flex items-center gap-2"><Award className="size-5" /> Certificates</h2>
      <ErrorText>{error}</ErrorText>
      {data?.length === 0 && <Empty>No certificates yet. They appear here once an admin awards you one.</Empty>}
      <div className="grid gap-3 sm:grid-cols-2">
        {data?.map((c) => <CertificateCard key={c.id} certificate={c} />)}
      </div>
    </section>
  );
}
