import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client.js';

export function useFetch(url) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const reload = useCallback(
    () => api.get(url).then((d) => { setData(d); setError(''); }).catch((e) => setError(e.message)),
    [url],
  );
  useEffect(() => { reload(); }, [reload]);

  return { data, error, reload };
}
