import { getSentimentLabel } from '../../utils/formatters';

export default function SentimentGauge({ sentiment = 0.5, symbol }) {
  const pct = Math.round(sentiment * 100);
  const { label, color } = getSentimentLabel(sentiment);
  const rotation = -90 + (sentiment * 180);

  return (
    <div className="flex flex-col items-center gap-2">
      {/* Arc gauge */}
      <div className="relative w-24 h-12 overflow-hidden">
        <svg viewBox="0 0 100 50" className="w-full h-full">
          {/* Track */}
          <path d="M 5 50 A 45 45 0 0 1 95 50" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" strokeLinecap="round" />
          {/* Fill */}
          <path
            d="M 5 50 A 45 45 0 0 1 95 50"
            fill="none"
            stroke={`url(#sg-${symbol})`}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${sentiment * 141.4} 141.4`}
          />
          <defs>
            <linearGradient id={`sg-${symbol}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%"   stopColor="#ef4444" />
              <stop offset="50%"  stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#22c55e" />
            </linearGradient>
          </defs>
          {/* Needle */}
          <g transform={`translate(50,50) rotate(${rotation})`}>
            <line x1="0" y1="0" x2="0" y2="-34" stroke="white" strokeWidth="2" strokeLinecap="round" />
            <circle cx="0" cy="0" r="3" fill="white" />
          </g>
        </svg>
      </div>
      <div className="text-center">
        <p className="text-xs font-display font-semibold" style={{ color }}>{label}</p>
        <p className="text-xs text-slate-600 font-mono">{pct}% bullish</p>
      </div>
    </div>
  );
}