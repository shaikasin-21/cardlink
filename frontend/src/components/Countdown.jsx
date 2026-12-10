import { useEffect, useState } from 'react';

export default function Countdown({ card, onDone }) {
  const target = new Date(card.unlockAt).getTime();
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  const left = Math.max(0, target - now);
  useEffect(() => { if (left === 0) { const id = setTimeout(onDone, 1500); return () => clearTimeout(id); } }, [left === 0]);
  const parts = [['days', Math.floor(left / 864e5)], ['hours', Math.floor(left / 36e5) % 24],
    ['minutes', Math.floor(left / 6e4) % 60], ['seconds', Math.floor(left / 1e3) % 60]];
  return (
    <>
      <p className="view-intro">{card.senderName} sent {card.recipientName} a card. It opens in</p>
      <div className="countdown">
        {parts.map(([label, v]) => <div key={label}><strong>{String(v).padStart(2, '0')}</strong>{label}</div>)}
      </div>
      <p className="hint">Keep this page open, or come back at {new Date(target).toLocaleString()}.</p>
    </>
  );
}
