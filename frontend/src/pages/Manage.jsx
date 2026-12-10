import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getManage, updateSong } from '../api.js';
import { stopSong } from '../music.js';
import SongPicker from '../components/SongPicker.jsx';

export default function Manage() {
  const { token } = useParams();
  const [data, setData] = useState(null);
  const [song, setSong] = useState('birthday');
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');

  useEffect(() => {
    getManage(token)
      .then((d) => { setData(d); setSong(d.song || 'birthday'); setUrl(d.customSongUrl || ''); })
      .catch((e) => setError(e.message));
  }, [token]);

  async function save() {
    stopSong(); setSaved(''); setError('');
    try {
      setData(await updateSong(token, { song, customSongUrl: url || null }));
      setSaved('Song saved. They’ll hear it the next time they open the card.');
    } catch (e) { setError(e.message); }
  }

  if (error && !data) return <main className="manage"><p className="error">{error}</p></main>;
  if (!data) return <main className="manage"><p>Loading…</p></main>;
  const cardLink = `${location.origin}/c/${data.shortId}`;

  return (
    <main className="manage">
      <h1>Your card for {data.recipientName}</h1>
      <p><a href={cardLink} target="_blank" rel="noreferrer">{cardLink}</a></p>

      <section className="stat-row">
        <div><strong>{data.viewCount}</strong> times opened</div>
        <div><strong>{data.openedAt ? new Date(data.openedAt).toLocaleString() : 'Not yet'}</strong> first opened</div>
      </section>

      <section>
        <h2>Their wish</h2>
        {data.wish
          ? <blockquote className="wish-quote">“{data.wish}”<span>{new Date(data.wishedAt).toLocaleString()}</span></blockquote>
          : <p className="hint">No wish yet. It shows up here after {data.recipientName} blows out the candles.</p>}
      </section>

      <section className="form">
        <h2>Music</h2>
        <SongPicker song={song} url={url} onSong={setSong} onUrl={setUrl} />
        {error && <p className="error">{error}</p>}
        {saved && <p>{saved}</p>}
        <button className="primary" onClick={save}>Save song</button>
      </section>
    </main>
  );
}
