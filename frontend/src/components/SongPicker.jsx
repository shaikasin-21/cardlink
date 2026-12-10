import { useEffect, useState } from 'react';
import { SONGS, playSong, stopSong } from '../music.js';

export default function SongPicker({ song, url, onSong, onUrl }) {
  const [playing, setPlaying] = useState(false);
  useEffect(() => () => stopSong(), []);
  const change = (fn) => (e) => { stopSong(); setPlaying(false); fn(e.target.value); };
  const toggle = () => {
    if (playing) { stopSong(); setPlaying(false); } else { playSong(song, url); setPlaying(true); }
  };
  return (
    <div className="song-picker">
      <label>Music when the card opens
        <select value={song} onChange={change(onSong)}>
          {Object.entries(SONGS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
        </select>
      </label>
      {song === 'custom' && (
        <label>MP3 link
          <input type="url" value={url} onChange={change(onUrl)} placeholder="https://example.com/song.mp3" />
        </label>
      )}
      {song !== 'none' && (
        <button type="button" className="ghost" onClick={toggle}>{playing ? 'Stop preview' : 'Play preview'}</button>
      )}
    </div>
  );
}
