import { useState } from 'react';
import { OCCASIONS, THEMES } from '../themes.js';
import { stopSong } from '../music.js';
import { createCard } from '../api.js';
import CardFace from '../components/CardFace.jsx';
import Cake from '../components/Cake.jsx';
import SongPicker from '../components/SongPicker.jsx';

const empty = { occasion: 'birthday', theme: 'marigold', recipientName: '', senderName: '', message: '',
  candles: 5, song: 'birthday', customSongUrl: '', photos: [], unlockAt: '' };

function compress(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, 900 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL('image/jpeg', 0.75));
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export default function Create() {
  const [card, setCard] = useState(empty);
  const [links, setLinks] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState('');
  const set = (k) => (e) => setCard({ ...card, [k]: e.target.value });
  const update = (k) => (v) => setCard((c) => ({ ...c, [k]: v }));
  const isBirthday = card.occasion === 'birthday';

  async function addPhotos(e) {
    const files = [...e.target.files].slice(0, 4 - card.photos.length);
    e.target.value = '';
    try {
      const urls = await Promise.all(files.map(compress));
      setCard((c) => ({ ...c, photos: [...c.photos, ...urls] }));
    } catch { setError('One of those files isn’t an image. Choose JPG or PNG photos.'); }
  }

  async function submit(e) {
    e.preventDefault();
    stopSong();
    setSaving(true); setError('');
    try {
      const { shortId, manageToken } = await createCard({
        ...card, candles: Number(card.candles), customSongUrl: card.customSongUrl || null,
        unlockAt: card.unlockAt ? new Date(card.unlockAt).toISOString() : null,
      });
      setLinks({ card: `${location.origin}/c/${shortId}`, manage: `${location.origin}/m/${manageToken}` });
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  async function copy(which) {
    await navigator.clipboard.writeText(links[which]);
    setCopied(which); setTimeout(() => setCopied(''), 2000);
  }

  return (
    <main className="create">
      <header className="hero">
        <h1>Send a card as a link.</h1>
        <p>Write a message, add photos and music, and share the link. On birthdays they make a wish and blow out the candles for real.</p>
      </header>

      <div className="create-grid">
        <form onSubmit={submit} className="form">
          <label>Occasion
            <select value={card.occasion} onChange={set('occasion')}>
              {Object.entries(OCCASIONS).map(([k, o]) => <option key={k} value={k}>{o.emoji} {o.label}</option>)}
            </select>
          </label>
          <fieldset>
            <legend>Envelope colour</legend>
            <div className="swatches">
              {Object.entries(THEMES).map(([k, t]) => (
                <button type="button" key={k} aria-label={t.label} aria-pressed={card.theme === k}
                  className="swatch" style={{ background: t.envelope }} onClick={() => update('theme')(k)} />
              ))}
            </div>
          </fieldset>
          <label>To<input required maxLength={60} value={card.recipientName} onChange={set('recipientName')} placeholder="Priya" /></label>
          <label>From<input required maxLength={60} value={card.senderName} onChange={set('senderName')} placeholder="Asin" /></label>
          <label>Message
            <textarea required maxLength={2000} rows={5} value={card.message} onChange={set('message')} placeholder="Write something they’ll want to read twice." />
          </label>
          <div>
            <p className="field-note">Need words? Tap one to use it.</p>
            <div className="chips">
              {OCCASIONS[card.occasion].ideas.map((t) => (
                <button type="button" className="chip" key={t} onClick={() => update('message')(t)}>{t}</button>
              ))}
            </div>
          </div>

          {isBirthday && (
            <label>Candles on the cake: {card.candles}
              <input type="range" min="1" max="9" value={card.candles} onChange={set('candles')} />
            </label>
          )}

          <SongPicker song={card.song} url={card.customSongUrl} onSong={update('song')} onUrl={update('customSongUrl')} />

          <div>
            <label>Photos (up to 4)
              <input type="file" accept="image/*" multiple onChange={addPhotos} disabled={card.photos.length >= 4} />
            </label>
            {card.photos.length > 0 && (
              <div className="thumbs">
                {card.photos.map((p, i) => (
                  <div className="thumb" key={i}>
                    <img src={p} alt={`Photo ${i + 1}`} />
                    <button type="button" aria-label={`Remove photo ${i + 1}`}
                      onClick={() => update('photos')(card.photos.filter((_, j) => j !== i))}>×</button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <label>Open on (optional)
            <input type="datetime-local" value={card.unlockAt} onChange={set('unlockAt')} />
            <span className="field-note">The card shows a countdown and stays sealed until then.</span>
          </label>

          {error && <p className="error">{error}</p>}
          <button className="primary" disabled={saving}>{saving ? 'Creating link…' : 'Create link'}</button>

          {links && (
            <div className="share">
              <p>Your card is ready.</p>
              <code>{links.card}</code>
              <div className="share-actions">
                <button type="button" onClick={() => copy('card')}>{copied === 'card' ? 'Copied' : 'Copy link'}</button>
                <a href={`https://wa.me/?text=${encodeURIComponent('I made you a card 💌 ' + links.card)}`} target="_blank" rel="noreferrer">Share on WhatsApp</a>
                <a href={links.card} target="_blank" rel="noreferrer">Open card</a>
              </div>
              <p className="manage-note">Your private manage link. Use it to read their wish and change the song. Don’t share it.</p>
              <code>{links.manage}</code>
              <div className="share-actions">
                <button type="button" onClick={() => copy('manage')}>{copied === 'manage' ? 'Copied' : 'Copy manage link'}</button>
                <a href={links.manage} target="_blank" rel="noreferrer">Open manage page</a>
              </div>
            </div>
          )}
        </form>

        <section className="preview" aria-label="Preview">
          {isBirthday && <Cake count={Number(card.candles)} />}
          <CardFace card={card} />
        </section>
      </div>
    </main>
  );
}
