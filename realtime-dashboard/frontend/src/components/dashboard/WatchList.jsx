import { Star, TrendingUp, TrendingDown, X } from 'lucide-react';
import { formatPrice, formatChange } from '../../utils/formatters';
import clsx from 'clsx';

export default function WatchList({ assets, watchlist, onRemove, onSelect }) {
  const watched = assets.filter(a => watchlist.some(w => w.asset_symbol === a.symbol));

  return (
    <div className="card h-full flex flex-col">
      <div className="flex items-center gap-2 mb-4">
        <Star className="w-4 h-4 text-amber-400" fill="currentColor" />
        <h3 className="font-display font-bold text-white text-sm">Watchlist</h3>
        <span className="ml-auto text-xs text-slate-600 font-mono">{watched.length} assets</span>
      </div>

      {watched.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-slate-600 text-sm font-body">
          <div className="text-center">
            <Star className="w-6 h-6 mx-auto mb-2 opacity-30" />
            <p>Star assets to watch them</p>
          </div>
        </div>
      ) : (
        <div className="space-y-2 flex-1 overflow-y-auto">
          {watched.map(asset => {
            const isUp = (asset.change_pct ?? 0) >= 0;
            return (
              <div
                key={asset.symbol}
                onClick={() => onSelect?.(asset)}
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/[0.04] transition-colors cursor-pointer group"
              >
                <div className="text-base w-6 text-center">{asset.icon}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-mono font-semibold text-white">{asset.symbol}</p>
                  <p className="text-xs text-slate-600 font-body truncate">{asset.name}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-mono text-white">{formatPrice(asset.price)}</p>
                  <p className={clsx('text-xs font-mono', isUp ? 'text-brand-400' : 'text-red-400')}>
                    {formatChange(asset.change_pct)}
                  </p>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); onRemove?.(asset.symbol); }}
                  className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-red-400 transition-all ml-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}