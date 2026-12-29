import { Download, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import { ErrorText } from '../../components/ui.jsx';

/** Preview and download for one certificate. `onDelete` is given to admins only. */
export default function CertificateCard({ certificate, onDelete }) {
  const [links, setLinks] = useState(null);
  const [error, setError] = useState('');
  const fetchLinks = () => api.get(`/certificates/${certificate.id}/links`);

  useEffect(() => {
    fetchLinks().then(setLinks).catch((e) => setError(e.message));
  }, [certificate.id]);

  // Signed links expire, so ask for a fresh one at click time.
  const download = async () => {
    try {
      window.location.assign((await fetchLinks()).download);
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <figure className="flex min-w-0 flex-col gap-2 rounded-xl border border-line bg-canvas p-2">
      <div className="grid aspect-[4/3] place-items-center overflow-hidden rounded-lg bg-white">
        {links && <img src={links.view} alt={certificate.title} className="size-full object-contain" />}
      </div>
      <figcaption className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold">{certificate.title}</p>
          <p className="text-xs text-muted">
            {certificate.owner && `${certificate.owner} · `}{new Date(certificate.createdAt).toLocaleDateString()}
          </p>
        </div>
        {onDelete && (
          <button className="btn btn-outline px-3" onClick={onDelete} aria-label={`Delete ${certificate.title}`}>
            <Trash2 className="size-4" />
          </button>
        )}
        <button className="btn px-3" onClick={download} aria-label={`Download ${certificate.title}`}>
          <Download className="size-4" />
        </button>
      </figcaption>
      <ErrorText>{error}</ErrorText>
    </figure>
  );
}
