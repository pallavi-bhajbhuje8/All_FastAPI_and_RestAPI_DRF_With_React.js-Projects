import { ExternalLink, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { timeAgo } from '../../utils/formatters';
import clsx from 'clsx';

const sentimentConfig = {
  bullish: { icon: TrendingUp,   color: 'text-brand-400', bg: 'bg-brand-400/10', border: 'border-brand-400/20' },
  bearish: { icon: TrendingDown, color: 'text-red-400',   bg: 'bg-red-400/10',   border: 'border-red-400/20'   },
  neutral: { icon: Minus,        color: 'text-slate-400', bg: 'bg-slate-400/10', border: 'border-slate-400/20' },
};

export default function NewsFeed({ news = [] }) {
  return (
    <div className="card h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display font-bold text-white text-sm">Market News</h3>
        <span className="text-xs text-slate-600 font-mono">{news.length} articles</span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pr-1">
        {news.map((item, i) => {
          const cfg = sentimentConfig[item.sentiment] || sentimentConfig.neutral;
          const Icon = cfg.icon;
          return (
            <div
              key={item.id || i}
              className="p-3 rounded-xl glass-md glass-hover group cursor-pointer transition-all"
            >
              <div className="flex items-start gap-3">
                <div className={clsx('p-1.5 rounded-lg shrink-0 border', cfg.bg, cfg.border)}>
                  <Icon className={clsx('w-3.5 h-3.5', cfg.color)} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-xs font-display font-semibold leading-snug line-clamp-2 mb-1">
                    {item.title}
                  </p>
                  <p className="text-slate-500 text-xs font-body leading-relaxed line-clamp-2 mb-2">
                    {item.summary}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-600 font-body">{item.source}</span>
                      <span className="text-slate-700">·</span>
                      <span className="text-xs text-slate-600 font-mono">{timeAgo(item.published)}</span>
                    </div>
                    <div className="flex gap-1">
                      {(item.tags || []).slice(0, 2).map(t => (
                        <span key={t} className="text-xs text-slate-600 bg-white/[0.04] px-1.5 py-0.5 rounded-md font-mono">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}