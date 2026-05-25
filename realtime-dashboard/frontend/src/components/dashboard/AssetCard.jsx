import { TrendingUp, TrendingDown, Star } from 'lucide-react';
import { formatPrice, formatChange, formatVolume, getAssetColor } from '../../utils/formatters';
import { useState, useEffect, useRef } from 'react';
import clsx from 'clsx';

export default function AssetCard({ asset, onWatch, isWatched, onClick }) {
  const isUp = (asset.change_pct ?? 0) >= 0;
  const prevPrice = useRef(asset.price);
  const [flashClass, setFlashClass] = useState('');

  useEffect(() => {
    if (prevPrice.current !== asset.price) {
      setFlashClass(asset.price > prevPrice.current ? 'price-flash-up' : 'price-flash-down');
      prevPrice.current = asset.price;
      const t = setTimeout(() => setFlashClass(''), 700);
      return () => clearTimeout(t);
    }
  }, [asset.price]);

  const color = getAssetColor(asset.symbol);

  return (
    <div
      onClick={() => onClick?.(asset)}
      className="card glass-hover cursor-pointer relative overflow-hidden group transition-all duration-300 hover:scale-[1.02] hover:shadow-xl"
      style={{ '--asset-color': color }}
    >
      {/* Accent line */}
      <div className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl" style={{ background: color }} />

      {/* Top row */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-lg font-display font-bold"
            style={{ background: `${color}20`, color }}
          >
            {asset.icon || asset.symbol[0]}
          </div>
          <div>
            <p className="font-display font-bold text-white text-sm">{asset.symbol}</p>
            <p className="text-slate-500 text-xs font-body">{asset.name}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={clsx(
            'text-xs px-2 py-0.5 rounded-md font-mono font-semibold border',
            asset.asset_type === 'crypto'
              ? 'text-purple-400 bg-purple-400/10 border-purple-400/20'
              : 'text-blue-400 bg-blue-400/10 border-blue-400/20'
          )}>
            {asset.asset_type.toUpperCase()}
          </span>
          <button
            onClick={(e) => { e.stopPropagation(); onWatch?.(asset.symbol); }}
            className={clsx(
              'p-1 rounded-lg transition-colors',
              isWatched ? 'text-amber-400' : 'text-slate-700 hover:text-amber-400'
            )}
          >
            <Star className="w-4 h-4" fill={isWatched ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>

      {/* Price */}
      <div className={clsx('mb-3', flashClass)}>
        <p className="font-mono font-bold text-white text-xl">{formatPrice(asset.price)}</p>
      </div>

      {/* Change */}
      <div className="flex items-center justify-between">
        <span className={isUp ? 'badge-up' : 'badge-down'}>
          {isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {formatChange(asset.change_pct)}
        </span>
        <div className="text-right">
          <p className="text-xs text-slate-600 font-body">Vol</p>
          <p className="text-xs text-slate-400 font-mono">{formatVolume(asset.volume)}</p>
        </div>
      </div>
    </div>
  );
}