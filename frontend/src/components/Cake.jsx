export default function Cake({ count = 5, out = [], onTap }) {
  const lit = count - out.length;
  return (
    <div className="cake" role="group" aria-label={`Cake with ${lit} of ${count} candles lit`}>
      <div className="candles">
        {Array.from({ length: count }, (_, i) => {
          const isOut = out.includes(i);
          return (
            <button type="button" key={i} className={`candle ${isOut ? 'is-out' : ''}`}
              onClick={() => onTap?.(i)} disabled={!onTap || isOut} aria-label={`Blow out candle ${i + 1}`}>
              <span className="flame" /><span className="smoke" />
            </button>
          );
        })}
      </div>
      <div className="tier tier-top" />
      <div className="tier tier-bottom" />
      <div className="plate" />
    </div>
  );
}
