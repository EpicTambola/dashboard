async function request(method, url, body) {
  // const res = await fetch(`/api${url}`, {
  const res = await fetch(`https://internal.epictambola.com/api${url}`, {
    method,
    headers: {
      'X-Requested-With': 'portal',
      ...(body && { 'Content-Type': 'application/json' }),
    },
    body: body && JSON.stringify(body),
    credentials: 'include',
    withCredentials: true,
  });

  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    // An expired session sends the user back to the login screen.
    if (res.status === 401 && url !== '/auth/login') window.dispatchEvent(new Event('auth:expired'));
    throw new Error(data?.message ?? 'Request failed');
  }
  return data;
}

export const api = {
  get: (url) => request('GET', url),
  post: (url, body) => request('POST', url, body),
  patch: (url, body) => request('PATCH', url, body),
  delete: (url) => request('DELETE', url),
};

/** PUT a file to a signed storage URL, reporting percent done. */
export const uploadFile = (url, file, onProgress = () => {}) =>
  new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', url);
    xhr.setRequestHeader('Content-Type', file.type);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => (xhr.status < 300 ? resolve() : reject(new Error('Upload failed, try again')));
    xhr.onerror = () => reject(new Error('Upload failed, check your connection'));
    xhr.send(file);
  });
