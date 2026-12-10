import { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getCard, sendWish } from '../api.js';
import { THEMES } from '../themes.js';
import { playSong, stopSong } from '../music.js';
import { listenForBlow } from '../blow.js';
import { confetti } from '../confetti.js';
import CardFace from '../components/CardFace.jsx';
import Cake from '../components/Cake.jsx';
import Countdown from '../components/Countdown.jsx';

export default function View() {
  const { shortId } = useParams();
  const [card, setCard] = useState(null);
  const [error, setError] = useState('');
  const [stage, setStage] = useState('sealed'); // sealed → wish → blow → reveal
  const [opening, setOpening] = useState(false);
  const [wish, setWish] = useState('');
  const [out, setOut] = useState([]);
  const [level, setLevel] = useState(0);
  const [micError, setMicError] = useState('');
  const [muted, setMuted] = useState(false);
  const stopMic = useRef(null);
  const count = card?.candles || 5;

  const load = () => getCard(shortId).then(setCard).catch((e) => setError(e.message));
  useEffect(() => {
    load();
    return () => { stopSong(); stopMic.current?.(); };
  }, [shortId]);

  useEffect(() => {
    if (stage !== 'blow' || out.length < count) return;
    stopMic.current?.(); stopMic.current = null;
    confetti();
    if (wish.trim()) sendWish(shortId, wish.trim()).catch(() => {});
    const id = setTimeout(() => setStage('reveal'), 1400);
    return () => clearTimeout(id);
  }, [out, stage]);

  function openEnvelope() {
    setOpening(true);
    playSong(card.song, card.customSongUrl);
    setTimeout(() => {
      if (card.occasion === 'birthday') setStage('wish');
      else { setStage('reveal'); confetti(); }
    }, 1700);
  }

  const blowOne = () => setOut((o) => {
    const lit = [...Array(count).keys()].filter((i) => !o.includes(i));
    return lit.length ? [...o, lit[Math.floor(Math.random() * lit.length)]] : o;
  });
  const tapOne = (i) => setOut((o) => (o.includes(i) ? o : [...o, i]));

  async function startBlowing() {
    setStage('blow'); setMicError('');
    try { stopMic.current = await listenForBlow(blowOne, setLevel); }
    catch { setMicError('The microphone is off, so tap each candle to blow it out.'); }
  }

  function toggleMusic() {
    if (muted) { playSong(card.song, card.customSongUrl); setMuted(false); }
    else { stopSong(); setMuted(true); }
  }

  if (error) return <main className="view"><p className="error">{error}</p><Link to="/">Make your own card</Link></main>;
  if (!card) return <main className="view"><p>Getting your card…</p></main>;
  if (card.locked) return <main className="view"><Countdown card={card} onDone={load} /></main>;

  const t = THEMES[card.theme] || THEMES.marigold;
  const photos = Array.isArray(card.photos) ? card.photos : [];

  if (stage === 'sealed') {
    return (
      <main className="view">
        <p className="view-intro">{card.senderName} sent you a card</p>
        <div className={`envelope ${opening ? 'is-open' : ''}`} style={{ '--env': t.envelope, '--flap': t.flap }}>
          <div className="env-back" />
          <div className="env-letter"><CardFace card={{ ...card, message: '' }} /></div>
          <div className="env-front" />
          <div className="env-flap" />
          {!opening && (
            <button className="seal" onClick={openEnvelope} aria-label="Open the card"><span>Tap to open</span></button>
          )}
        </div>
      </main>
    );
  }

  if (stage === 'wish' || stage === 'blow') {
    const allOut = out.length >= count;
    return (
      <main className="view">
        <h1 className="stage-title">
          {stage === 'wish' ? `Make a wish, ${card.recipientName}` : allOut ? 'Your wish is on its way ✨' : 'Now blow out the candles'}
        </h1>
        <Cake count={count} out={out} onTap={stage === 'blow' ? tapOne : null} />
        {stage === 'wish' ? (
          <div className="wish-box">
            <textarea rows={3} maxLength={500} value={wish} onChange={(e) => setWish(e.target.value)}
              placeholder="I wish…" aria-label="Your wish" />
            <p className="hint">If you write it here, {card.senderName} will get to read it. Leave it blank to keep it secret.</p>
            <button className="primary" onClick={startBlowing}>Blow out the candles</button>
          </div>
        ) : !allOut && (
          <div className="blow-box">
            {!micError && <div className="meter" aria-hidden="true"><span style={{ width: `${level * 100}%` }} /></div>}
            <p>{micError || 'Blow into your microphone. Each puff puts out a candle.'}</p>
            {!micError && <p className="hint">You can also tap a candle.</p>}
          </div>
        )}
      </main>
    );
  }

  return (
    <main className="view reveal">
      <CardFace card={card} typing />
      {photos.length > 0 && (
        <div className="photos">
          {photos.map((p, i) => <img key={i} src={p} alt={`Photo ${i + 1} from ${card.senderName}`} />)}
        </div>
      )}
      <div className="view-actions">
        {card.song !== 'none' && <button className="ghost" onClick={toggleMusic}>{muted ? 'Play music' : 'Mute music'}</button>}
        <button className="ghost" onClick={confetti}>More confetti</button>
        <Link className="make-own" to="/">Make a card for someone</Link>
      </div>
    </main>
  );
}
