import { useMemo } from 'react';
import { formatPrice } from '../../utils/formatters';

export default function OrderBook({ orderBook, currentPrice }) {
  if (!orderBook) return null;
  const { bids = [], asks = [] } = orderBook;

  const maxSize = useMemo(() => {
    const all = [...bids, ...asks].map(o => o.size);
    return Math.max(...all, 1);
  }, [bids, asks]);

  return (
    <div className="card h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-display font-bold text-white text-sm">Order Book</h3>
        <span className="text-xs text-slate-500 font-mono">Depth</span>
      </div>

      {/* Header */}
      <div className="grid grid-cols-2 text-xs text-slate-600 font-mono mb-1 px-1">
        <span>Price (USD)</span>
        <span className="text-right">Size</span>
      </div>

      {/* Asks (reversed — lowest ask on bottom near mid price) */}
      <div className="space-y-0.5 mb-1">
        {[...asks].reverse().slice(0, 7).map((ask, i) => {
          const pct = Math.round((ask.size / maxSize) * 100);
          return (
            <div
              key={i}
              className="grid grid-cols-2 text-xs px-1 py-0.5 rounded-sm cursor-default"
              style={{
                background: `linear-gradient(to left, rgba(239,68,68,0.1) ${pct}%, transparent ${pct}%)`
              }}
            >
              <span className="font-mono text-red-400">{formatPrice(ask.price)}</span>
              <span className="font-mono text-slate-400 text-right">{ask.size.toFixed(4)}</span>
            </div>
          );
        })}
      </div>

      {/* Mid price */}
      <div className="flex items-center gap-2 py-1.5 px-1 border-y border-white/[0.06] my-1">
        <span className="font-mono font-bold text-white text-sm">{formatPrice(currentPrice)}</span>
        <span className="text-xs text-slate-500 font-body">Mid Price</span>
      </div>

      {/* Bids */}
      <div className="space-y-0.5 mt-1">
        {bids.slice(0, 7).map((bid, i) => {
          const pct = Math.round((bid.size / maxSize) * 100);
          return (
            <div
              key={i}
              className="grid grid-cols-2 text-xs px-1 py-0.5 rounded-sm cursor-default"
              style={{
                background: `linear-gradient(to left, rgba(34,197,94,0.1) ${pct}%, transparent ${pct}%)`
              }}
            >
              <span className="font-mono text-brand-400">{formatPrice(bid.price)}</span>
              <span className="font-mono text-slate-400 text-right">{bid.size.toFixed(4)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}