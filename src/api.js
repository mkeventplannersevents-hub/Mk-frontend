// Leave VITE_API_URL empty while developing (the proxy handles it).
// When you deploy, set it to your backend address.
export const API = import.meta.env.VITE_API_URL || '';

const KEY = 'mk_admin_token';
export const getToken = () => {
  try { return sessionStorage.getItem(KEY) || ''; } catch { return ''; }
};
export const setToken = (t) => {
  try { sessionStorage.setItem(KEY, t); } catch { /* ignore */ }
};
export const clearToken = () => {
  try { sessionStorage.removeItem(KEY); } catch { /* ignore */ }
};

// Asks Cloudinary for a smaller, faster version of an image
export const optimizeImage = (url, width = 1000) =>
  url.includes('/upload/') ? url.replace('/upload/', `/upload/f_auto,q_auto,w_${width}/`) : url;

export async function apiFetch(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API}${path}`, { ...options, headers });
  let data = null;
  try { data = await res.json(); } catch { /* empty body */ }

  if (!res.ok) {
    const err = new Error(data?.message || 'Something went wrong. Please try again.');
    err.status = res.status;
    throw err;
  }
  return data;
}