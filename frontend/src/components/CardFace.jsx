import { useEffect, useState } from 'react';
import { OCCASIONS, THEMES } from '../themes.js';

export default function CardFace({ card, typing = false }) {
  const t = THEMES[card.theme] || THEMES.marigold;
  const o = OCCASIONS[card.occasion] || OCCASIONS.birthday;
  const full = card.message || 'Your message appears here.';
  const [n, setN] = useState(typing ? 0 : full.length);

  useEffect(() => {
    if (!typing) { setN(full.length); return; }
    setN(0);
    const id = setInterval(() => setN((x) => (x >= full.length ? x : x + 1)), 35);
    return () => clearInterval(id);
  }, [typing, full]);

  return (
    <div className="card-face" style={{ background: t.paper, color: t.ink, borderColor: t.envelope }}>
      <div className="card-emoji" aria-hidden="true">{o.emoji}</div>
      <h2 className="card-greeting">{o.greeting}, {card.recipientName || 'friend'}</h2>
      <p className="card-message" aria-label={full}>
        {full.slice(0, n)}{n < full.length && <span className="caret" aria-hidden="true">|</span>}
      </p>
      <p className="card-sign">— {card.senderName || 'you'}</p>
    </div>
  );
}
