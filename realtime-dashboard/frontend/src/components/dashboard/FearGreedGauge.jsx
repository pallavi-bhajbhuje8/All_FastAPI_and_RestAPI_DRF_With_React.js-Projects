import { useEffect, useState } from 'react';
import { tradingAPI } from '../../services/api';

export default function FearGreedGauge() {
  const [data, setData] = useState({ value: 50, label: 'Neutral', color: '#f59e0b', components: {} });

  useEffect(() => {
    tradingAPI.fearGreed().then(r => setData(r.data)).catch(() => {});
    const t = setInterval(() => {
      tradingAPI.fearGreed().then(r => setData(r.data)).catch(() => {});
    }, 30000);
    return () => clearInterval(t);
  }, []);

  const { value, label, color, components } = data;
  const rotation = -90 + (value / 100) * 180;

  return (
    <div className="card flex flex-col items-center">
      <h3 className="font-display font-bold text-white text-sm mb-4 self-start">
        Fear & Greed Index
      </h3>

      {/* Gauge arc */}
      <div className="relative w-36 h-20 overflow-hidden mb-2">
        <svg viewBox="0 0 120 60" className="w-full h-full">
          {/* Gradient arc segments */}
          {[
            { color: '#ef4444', dash: '28.3 113' },
            { color: '#f87171', dash: '28.3 113', offset: '28.3' },
            { color: '#f59e0b', dash: '28.3 113', offset: '56.6' },
            { color: '#4ade80', dash: '28.3 113', offset: '84.9' },
            { color: '#22c55e', dash: '28.3 113', offset: '113.2' },
          ].map((seg, i) => (
            <circle
              key={i}
              cx="60" cy="60" r="45"
              fill="none"
              stroke={seg.color}
              strokeWidth="10"
              strokeLinecap="butt"
              strokeDasharray={seg.dash}
              strokeDashoffset={seg.offset ? `-${seg.offset}` : '0'}
              transform="rotate(-180 60 60)"
              opacity="0.85"
            />
          ))}
          {/* Track bg */}
          <path
            d="M 15 60 A 45 45 0 0 1 105 60"
            fill="none" stroke="rgba(255,255,255,0.04)"
            strokeWidth="10" strokeLinecap="round"
          />
          {/* Colored fill */}
          <path
            d="M 15 60 A 45 45 0 0 1 105 60"
            fill="none" stroke={color}
            strokeWidth="10" strokeLinecap="round"
            strokeDasharray={`${(value / 100) * 141.4} 141.4`}
            opacity="0.9"
          />
          {/* Needle */}
          <g transform={`translate(60,60) rotate(${rotation})`}>
            <line x1="0" y1="2" x2="0" y2="-38"
              stroke="white" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="0" cy="0" r="4" fill="white" />
            <circle cx="0" cy="0" r="2" fill={color} />
          </g>
        </svg>
      </div>

      {/* Score */}
      <div className="text-center mb-4">
        <p className="font-display font-black text-4xl" style={{ color }}>
          {Math.round(value)}
        </p>
        <p className="font-display font-bold text-sm" style={{ color }}>{label}</p>
      </div>

      {/* Components */}
      {components && Object.keys(components).length > 0 && (
        <div className="w-full space-y-2">
          {Object.entries(components).map(([key, val]) => (
            <div key={key} className="flex items-center justify-between">
              <span className="text-xs text-slate-500 font-body capitalize">{key}</span>
              <div className="flex items-center gap-2">
                <div className="w-20 h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${val}%`, background: color }}
                  />
                </div>
                <span className="text-xs font-mono text-slate-400 w-10 text-right">
                  {val}%
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}