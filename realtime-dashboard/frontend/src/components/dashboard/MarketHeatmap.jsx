import { formatChange } from '../../utils/formatters';
import clsx from 'clsx';

const getHeatColor = (changePct) => {
  const v = changePct ?? 0;
  if (v > 5)  return { bg: 'rgba(34,197,94,0.35)',  border: 'rgba(34,197,94,0.5)',  text: '#86efac' };
  if (v > 2)  return { bg: 'rgba(34,197,94,0.2)',   border: 'rgba(34,197,94,0.3)',  text: '#4ade80' };
  if (v > 0)  return { bg: 'rgba(34,197,94,0.1)',   border: 'rgba(34,197,94,0.2)',  text: '#22c55e' };
  if (v > -2) return { bg: 'rgba(239,68,68,0.1)',   border: 'rgba(239,68,68,0.2)',  text: '#f87171' };
  if (v > -5) return { bg: 'rgba(239,68,68,0.2)',   border: 'rgba(239,68,68,0.3)',  text: '#ef4444' };
  return             { bg: 'rgba(239,68,68,0.35)',  border: 'rgba(239,68,68,0.5)',  text: '#fca5a5' };
};

export default function MarketHeatmap({ assets, onSelect }) {
  return (
    <div className="card">
      <h3 className="font-display font-bold text-white text-sm mb-4">Market Heatmap</h3>
      <div className="grid grid-cols-4 gap-2">
        {assets.map(a => {
          const { bg, border, text } = getHeatColor(a.change_pct);
          const size = a.market_cap > 1e12 ? 'large' : a.market_cap > 1e11 ? 'medium' : 'small';
          return (
            <div
              key={a.symbol}
              onClick={() => onSelect?.(a)}
              className="heatmap-cell rounded-xl cursor-pointer flex flex-col items-center justify-center gap-1 transition-all duration-200"
              style={{
                background: bg, borderWidth: 1, borderStyle: 'solid', borderColor: border,
                padding: size === 'large' ? '1rem' : size === 'medium' ? '0.75rem' : '0.5rem',
                minHeight: size === 'large' ? '80px' : size === 'medium' ? '68px' : '56px',
              }}
            >
              <span className="text-lg leading-none">{a.icon}</span>
              <span className="font-mono font-bold text-white text-xs">{a.symbol}</span>
              <span className="font-mono font-semibold text-xs" style={{ color: text }}>
                {formatChange(a.change_pct)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}