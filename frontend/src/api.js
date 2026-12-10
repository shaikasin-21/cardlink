const API = import.meta.env.VITE_API_URL || 'http://localhost:8080';

async function call(path, options, fallback) {
  const res = await fetch(`${API}${path}`, {
    headers: { 'Content-Type': 'application/json' }, ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const msg = body.message && !body.message.startsWith('Validation failed') ? body.message : fallback;
    throw new Error(res.status === 404 ? (body.message || 'Not found.') : msg);
  }
  return res.status === 204 ? null : res.json();
}

export const createCard = (card) =>
  call('/api/cards', { method: 'POST', body: JSON.stringify(card) }, 'Could not save the card. Check every field and try again.');
export const getCard = (id) => call(`/api/cards/${id}`, {}, 'Could not load the card. Refresh to try again.');
export const sendWish = (id, wish) =>
  call(`/api/cards/${id}/wish`, { method: 'POST', body: JSON.stringify({ wish }) }, 'Could not send the wish.');
export const getManage = (token) => call(`/api/manage/${token}`, {}, 'Could not load this card.');
export const updateSong = (token, body) =>
  call(`/api/manage/${token}/song`, { method: 'PUT', body: JSON.stringify(body) }, 'Could not save the song.');
