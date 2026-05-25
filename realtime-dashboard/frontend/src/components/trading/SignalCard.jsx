import { TrendingUp, TrendingDown, Minus, Zap } from 'lucide-react';
import { formatPrice, formatChange } from '../../utils/formatters';
import clsx from 'clsx';

const SIGNAL_CONFIG = {
  BUY:  { icon: TrendingUp,   color: 'text-brand-400', bg: 'bg-brand-400/10',  border: 'border-brand-400/30',  label: 'BUY'  },
  SELL: { icon: TrendingDown, color: 'text-red-400',   bg: 'bg-red-400/10',    border: 'border-red-400/30',    label: 'SELL' },
  HOLD: { icon: Minus,        color: 'text-amber-400', bg: 'bg-amber-400/10',  border: 'border-amber-400/30',  label: 'HOLD' },
};

export default function SignalCard({ signal, onClick }) {
  const cfg  = SIGNAL_CONFIG[signal.signal] || SIGNAL_CONFIG.HOLD;
  const Icon = cfg.icon;
  const bars = Math.round(signal.confidence / 20); // 1-5 bars

  return (
    <div
      onClick={() => onClick?.(signal)}
      className={clsx(
        'card glass-hover cursor-pointer relative overflow-hidden',
        'hover:scale-[1.02] transition-all duration-200 border',
        cfg.border
      )}
    >
      {/* Signal badge */}
      <div className={clsx(
        'absolute top-3 right-3 flex items-center gap-1 px-2 py-1 rounded-lg',
        'text-xs font-display font-bold border',
        cfg.bg, cfg.color, cfg.border
      )}>
        <Icon className="w-3 h-3" />
        {cfg.label}
      </div>

      {/* Asset info */}
      <div className="flex items-center gap-3 mb-4 pr-16">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold"
          style={{ background: `${signal.color}20`, color: signal.color }}
        >
          {signal.icon}
        </div>
        <div>
          <p className="font-display font-bold text-white text-sm">{signal.symbol}</p>
          <p className="text-slate-500 text-xs font-body">{signal.name}</p>
        </div>
      </div>

      {/* Price */}
      <p className="font-mono font-bold text-white text-lg mb-2">
        {formatPrice(signal.price)}
      </p>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div>
          <p className="text-xs text-slate-600 font-body">RSI</p>
          <div className="flex items-center gap-1.5 mt-0.5">
            <div className="flex-1 h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${signal.rsi}%`,
                  background: signal.rsi < 30 ? '#22c55e' : signal.rsi > 70 ? '#ef4444' : '#f59e0b',
                }}
              />
            </div>
            <span className="text-xs font-mono text-slate-400">{signal.rsi}</span>
          </div>
        </div>
        <div>
          <p className="text-xs text-slate-600 font-body">24h</p>
          <span className={(signal.change_pct ?? 0) >= 0 ? 'badge-up text-xs' : 'badge-down text-xs'}>
            {formatChange(signal.change_pct)}
          </span>
        </div>
      </div>

      {/* Confidence bars */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-slate-600 font-body">Confidence</span>
          <span className={clsx('text-xs font-mono font-bold', cfg.color)}>
            {signal.confidence}%
          </span>
        </div>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map(b => (
            <div
              key={b}
              className="flex-1 h-1.5 rounded-full transition-all"
              style={{
                background: b <= bars
                  ? (signal.signal === 'BUY' ? '#22c55e' : signal.signal === 'SELL' ? '#ef4444' : '#f59e0b')
                  : 'rgba(255,255,255,0.06)',
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}