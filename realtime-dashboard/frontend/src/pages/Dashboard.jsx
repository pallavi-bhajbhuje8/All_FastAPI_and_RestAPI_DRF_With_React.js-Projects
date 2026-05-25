import { useState, useCallback, useEffect, useRef } from 'react';
import { useWebSocket } from '../hooks/useWebSocket';
import { useNotifications } from '../hooks/useNotifications';
import { useSoundNotification } from '../hooks/useSoundNotification';
import { assetsAPI, newsAPI } from '../services/api';
import Header from '../components/layout/Header';
import AssetCard from '../components/dashboard/AssetCard';
import PriceChart from '../components/dashboard/PriceChart';
import MarketOverview from '../components/dashboard/MarketOverview';
import WatchList from '../components/dashboard/WatchList';
import OrderBook from '../components/dashboard/OrderBook';
import SentimentGauge from '../components/dashboard/SentimentGauge';
import MarketHeatmap from '../components/dashboard/MarketHeatmap';
import PortfolioWidget from '../components/dashboard/PortfolioWidget';
import NewsFeed from '../components/dashboard/NewsFeed';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import {
  Activity, TrendingUp, DollarSign, Zap, Clock,
  LayoutGrid, BarChart2, List, RefreshCw, Filter
} from 'lucide-react';
import { formatPrice, formatChange, formatVolume, getSentimentLabel } from '../utils/formatters';
import clsx from 'clsx';

const TIME_FILTERS = ['5M', '1H', '24H', '7D', '30D'];
const VIEW_MODES   = ['grid', 'list', 'heatmap'];

export default function Dashboard() {
  const { addToast } = useNotifications();
  const { playChime } = useSoundNotification();

  const [assets, setAssets]       = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [selected, setSelected]   = useState(null);
  const [wsConn, setWsConn]       = useState(false);
  const [loading, setLoading]     = useState(true);
  const [timeFilter, setTimeFilter] = useState('24H');
  const [viewMode, setViewMode]   = useState('grid');
  const [assetFilter, setAssetFilter] = useState('all');
  const [news, setNews]           = useState([]);
  const [activeTab, setActiveTab] = useState('chart'); // chart|orderbook|sentiment|news
  const prevPrices = useRef({});

  // Load initial data
  useEffect(() => {
    (async () => {
      try {
        const [aRes, wRes, nRes] = await Promise.all([
          assetsAPI.list(), assetsAPI.watchlist(), newsAPI.list(),
        ]);
        setAssets(aRes.data);
        setWatchlist(wRes.data);
        setSelected(aRes.data[0]);
        setNews(nRes.data);
      } catch {}
      setLoading(false);
    })();
  }, []);

  // WebSocket
  const { send } = useWebSocket({
    endpoint: '/ws/dashboard',
    onMessage: useCallback((data) => {
      if (data.type === 'initial_data' || data.type === 'price_update') {
        setWsConn(true);
        const updated = data.data || [];
        if (data.news) setNews(data.news);

        setAssets(prev => {
          const map = {};
          prev.forEach(a => map[a.symbol] = a);
          updated.forEach(u => {
            // Price alert check
            const wl = watchlist.find(w => w.asset_symbol === u.symbol);
            if (wl?.alert_price) {
              const prev = prevPrices.current[u.symbol];
              const hit = wl.alert_type === 'above'
                ? u.price >= wl.alert_price && (!prev || prev < wl.alert_price)
                : u.price <= wl.alert_price && (!prev || prev > wl.alert_price);
              if (hit) {
                addToast({
                  title: `🎯 Alert: ${u.symbol}`,
                  message: `${u.symbol} hit ${formatPrice(wl.alert_price)}`,
                  notif_type: 'price_alert',
                });
                playChime('price');
              }
            }
            prevPrices.current[u.symbol] = u.price;
            map[u.symbol] = { ...(map[u.symbol] || {}), ...u };
          });
          return Object.values(map);
        });

        // Update selected
        if (selected) {
          const upd = updated.find(u => u.symbol === selected.symbol);
          if (upd) setSelected(p => ({ ...p, ...upd }));
        }
      }
    }, [watchlist, selected, addToast, playChime]),
  });

  // Watch toggle
  const handleWatch = async (symbol) => {
    const isWatched = watchlist.some(w => w.asset_symbol === symbol);
    if (isWatched) {
      await assetsAPI.removeWatch(symbol);
      setWatchlist(p => p.filter(w => w.asset_symbol !== symbol));
      addToast({ title: 'Removed', message: `${symbol} removed from watchlist`, notif_type: 'system' });
    } else {
      const { data } = await assetsAPI.addWatch({ asset_symbol: symbol });
      setWatchlist(p => [...p, data]);
      addToast({ title: 'Watching', message: `${symbol} added to watchlist`, notif_type: 'success' });
      playChime('success');
    }
  };

  if (loading) return (
    <div className="flex-1 flex items-center justify-center">
      <LoadingSpinner size="lg" label="Loading market data..." />
    </div>
  );

  const filteredAssets = assetFilter === 'all'
    ? assets
    : assets.filter(a => a.asset_type === assetFilter);

  const totalMarketCap = assets.reduce((s, a) => s + (a.market_cap || 0), 0);
  const gainers        = assets.filter(a => (a.change_pct ?? 0) >= 0).length;
  const avgSentiment   = assets.length
    ? assets.reduce((s, a) => s + (a.sentiment || 0.5), 0) / assets.length
    : 0.5;

  const ticker = [...assets, ...assets, ...assets];

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header
        title="Market Dashboard"
        subtitle={`${assets.length} assets • ${gainers}/${assets.length} gainers • ${formatVolume(totalMarketCap)} total cap`}
        wsStatus={wsConn}
      />

      {/* Ticker tape */}
      <div className="border-b border-white/[0.04] overflow-hidden py-2 shrink-0 bg-surface-900/50">
        <div className="flex overflow-hidden" style={{ maskImage: 'linear-gradient(to right, transparent, black 5%, black 95%, transparent)' }}>
          <div className="ticker-track gap-6 flex shrink-0">
            {ticker.map((a, i) => (
              <button
                key={i}
                onClick={() => setSelected(a)}
                className="flex items-center gap-2 px-3 py-0.5 rounded-lg hover:bg-white/[0.04] transition-colors whitespace-nowrap"
              >
                <span className="text-slate-400 font-mono font-semibold text-xs">{a.symbol}</span>
                <span className="text-white font-mono text-xs">{formatPrice(a.price)}</span>
                <span className={clsx('font-mono text-xs', (a.change_pct ?? 0) >= 0 ? 'text-brand-400' : 'text-red-400')}>
                  {formatChange(a.change_pct)}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main body */}
      <div className="flex-1 overflow-y-auto">
        {/* Top stats */}
        <div className="px-6 pt-5 pb-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total Market Cap', value: formatVolume(totalMarketCap), icon: DollarSign, color: '#22c55e', sub: `${assets.length} assets` },
            { label: 'Gainers / Losers', value: `${gainers} / ${assets.length - gainers}`, icon: TrendingUp, color: '#4ade80', sub: 'today' },
            { label: 'Market Sentiment', value: getSentimentLabel(avgSentiment).label, icon: Activity, color: getSentimentLabel(avgSentiment).color, sub: `${Math.round(avgSentiment * 100)}% bullish` },
            { label: 'Watchlist', value: `${watchlist.length} assets`, icon: Zap, color: '#f59e0b', sub: 'tracked' },
          ].map((s, i) => (
            <div key={i} className="card flex items-center gap-3" style={{ animationDelay: `${i * 80}ms` }}>
              <div className="p-2.5 rounded-xl shrink-0" style={{ background: `${s.color}15` }}>
                <s.icon className="w-5 h-5" style={{ color: s.color }} />
              </div>
              <div className="min-w-0">
                <p className="font-display font-bold text-white text-base leading-tight truncate">{s.value}</p>
                <p className="text-slate-500 text-xs font-body">{s.label}</p>
                <p className="text-slate-600 text-xs font-mono">{s.sub}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="px-6 pb-6 space-y-5">
          {/* Main chart area */}
          {selected && (
            <div className="grid grid-cols-12 gap-4">
              {/* Left: chart */}
              <div className="col-span-8 card">
                {/* Asset header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-bold font-display shrink-0"
                      style={{ background: `${selected.color || '#22c55e'}20`, color: selected.color || '#22c55e' }}
                    >
                      {selected.icon}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-display font-bold text-white text-lg">{selected.name}</h2>
                        <span className={clsx(
                          'text-xs px-2 py-0.5 rounded-md font-mono border',
                          selected.asset_type === 'crypto'
                            ? 'text-purple-400 bg-purple-400/10 border-purple-400/20'
                            : 'text-blue-400 bg-blue-400/10 border-blue-400/20'
                        )}>
                          {selected.asset_type?.toUpperCase()}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="font-mono font-bold text-white text-2xl">{formatPrice(selected.price)}</span>
                        <span className={(selected.change_pct ?? 0) >= 0 ? 'badge-up' : 'badge-down'}>
                          {formatChange(selected.change_pct)}
                        </span>
                        <span className="text-slate-500 text-xs font-mono">
                          H: {formatPrice(selected.high_24h)} · L: {formatPrice(selected.low_24h)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 items-end">
                    {/* Time filters */}
                    <div className="flex gap-1">
                      {TIME_FILTERS.map(f => (
                        <button
                          key={f}
                          onClick={() => setTimeFilter(f)}
                          className={clsx(
                            'px-2.5 py-1 rounded-lg text-xs font-mono font-semibold transition-all',
                            timeFilter === f ? 'bg-brand-500 text-white' : 'text-slate-500 hover:text-slate-300 hover:bg-white/[0.04]'
                          )}
                        >{f}</button>
                      ))}
                    </div>
                    {/* Tabs */}
                    <div className="flex gap-1">
                      {['chart', 'orderbook', 'sentiment'].map(t => (
                        <button
                          key={t}
                          onClick={() => setActiveTab(t)}
                          className={clsx(
                            'px-2.5 py-1 rounded-lg text-xs font-body capitalize transition-all',
                            activeTab === t ? 'bg-white/[0.08] text-white' : 'text-slate-600 hover:text-slate-400'
                          )}
                        >{t}</button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Tab content */}
                {activeTab === 'chart' && (
                  <>
                    <PriceChart
                      asset={selected}
                      livePrice={assets.find(a => a.symbol === selected.symbol)?.price}
                    />
                    {/* OHLCV Stats */}
                    <div className="grid grid-cols-5 gap-3 mt-4 pt-4 border-t border-white/[0.06]">
                      {[
                        { label: 'Open',      value: formatPrice(selected.open_price), colored: false },
                        { label: '24h High',  value: formatPrice(selected.high_24h),   colored: false },
                        { label: '24h Low',   value: formatPrice(selected.low_24h),    colored: false },
                        { label: 'Volume',    value: formatVolume(selected.volume),    colored: false },
                        { label: 'Mkt Cap',   value: formatVolume(selected.market_cap), colored: false },
                      ].map(s => (
                        <div key={s.label} className="text-center">
                          <p className="text-xs text-slate-500 font-body mb-0.5">{s.label}</p>
                          <p className="font-mono font-semibold text-white text-sm">{s.value}</p>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {activeTab === 'orderbook' && (
                  <OrderBook
                    orderBook={selected.order_book}
                    currentPrice={assets.find(a => a.symbol === selected.symbol)?.price || selected.price}
                  />
                )}

                {activeTab === 'sentiment' && (
                  <div className="flex flex-col items-center justify-center py-8 gap-6">
                    <SentimentGauge sentiment={selected.sentiment || 0.5} symbol={selected.symbol} />
                    <div className="grid grid-cols-3 gap-4 w-full">
                      {[
                        { label: 'Bullish Score',  value: `${Math.round((selected.sentiment || 0.5) * 100)}%`,        color: '#22c55e' },
                        { label: 'Bearish Score',  value: `${Math.round((1 - (selected.sentiment || 0.5)) * 100)}%`, color: '#ef4444' },
                        { label: 'Confidence',     value: 'High',                                                      color: '#f59e0b' },
                      ].map(s => (
                        <div key={s.label} className="glass-md rounded-xl p-3 text-center">
                          <p className="font-display font-bold text-lg" style={{ color: s.color }}>{s.value}</p>
                          <p className="text-xs text-slate-500 font-body">{s.label}</p>
                        </div>
                      ))}
                    </div>
                    <div className="w-full glass-md rounded-xl p-4">
                      <p className="text-xs text-slate-500 font-body mb-2">AI Analysis (Simulated)</p>
                      <p className="text-sm text-slate-300 font-body leading-relaxed">
                        {selected.symbol} shows {getSentimentLabel(selected.sentiment || 0.5).label.toLowerCase()} momentum
                        with {(selected.change_pct ?? 0) >= 0 ? 'positive' : 'negative'} price action over the last 24h.
                        Volume is {(selected.volume || 0) > 1e9 ? 'high' : 'moderate'} indicating{' '}
                        {(selected.volume || 0) > 1e9 ? 'strong' : 'average'} market participation.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Right panel */}
              <div className="col-span-4 space-y-4">
                <WatchList
                  assets={assets}
                  watchlist={watchlist}
                  onRemove={handleWatch}
                  onSelect={setSelected}
                />
                <PortfolioWidget assets={assets} />
              </div>
            </div>
          )}

          {/* Filter + View toggle */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-500" />
              {['all', 'crypto', 'stock'].map(f => (
                <button
                  key={f}
                  onClick={() => setAssetFilter(f)}
                  className={clsx(
                    'px-3 py-1 rounded-lg text-xs font-body capitalize transition-all',
                    assetFilter === f ? 'bg-brand-500/10 text-brand-400 border border-brand-500/20' : 'text-slate-500 hover:text-slate-300'
                  )}
                >{f === 'all' ? 'All Assets' : f}</button>
              ))}
            </div>
            <div className="flex items-center gap-1 glass rounded-xl p-1">
              {[
                { mode: 'grid',    Icon: LayoutGrid },
                { mode: 'list',    Icon: List },
                { mode: 'heatmap', Icon: BarChart2 },
              ].map(({ mode, Icon }) => (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  className={clsx(
                    'p-1.5 rounded-lg transition-all',
                    viewMode === mode ? 'bg-white/[0.08] text-white' : 'text-slate-600 hover:text-slate-400'
                  )}
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              ))}
            </div>
          </div>

          {/* Asset list */}
          {viewMode === 'heatmap' ? (
            <MarketHeatmap assets={filteredAssets} onSelect={setSelected} />
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {filteredAssets.map(a => (
                <AssetCard
                  key={a.symbol} asset={a}
                  isWatched={watchlist.some(w => w.asset_symbol === a.symbol)}
                  onWatch={handleWatch}
                  onClick={setSelected}
                />
              ))}
            </div>
          ) : (
            // List view
            <div className="card">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/[0.06]">
                    {['Asset','Price','24h Change','Volume','Mkt Cap','Sentiment',''].map(h => (
                      <th key={h} className="pb-3 pr-4 text-left text-xs text-slate-500 font-display font-semibold uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {filteredAssets.map(a => (
                    <tr key={a.symbol} className="hover:bg-white/[0.02] transition-colors cursor-pointer" onClick={() => setSelected(a)}>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2.5">
                          <span className="text-base w-6 text-center">{a.icon}</span>
                          <div>
                            <p className="font-mono font-bold text-white text-sm">{a.symbol}</p>
                            <p className="text-xs text-slate-500 font-body">{a.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-4 font-mono text-white">{formatPrice(a.price)}</td>
                      <td className="py-3 pr-4">
                        <span className={(a.change_pct ?? 0) >= 0 ? 'badge-up' : 'badge-down'}>
                          {formatChange(a.change_pct)}
                        </span>
                      </td>
                      <td className="py-3 pr-4 font-mono text-slate-300 text-xs">{formatVolume(a.volume)}</td>
                      <td className="py-3 pr-4 font-mono text-slate-300 text-xs">{formatVolume(a.market_cap)}</td>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 rounded-full overflow-hidden bg-white/[0.06]">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{
                                width: `${(a.sentiment || 0.5) * 100}%`,
                                background: `linear-gradient(to right, #ef4444, #f59e0b, #22c55e)`,
                              }}
                            />
                          </div>
                          <span className="text-xs font-mono" style={{ color: getSentimentLabel(a.sentiment || 0.5).color }}>
                            {Math.round((a.sentiment || 0.5) * 100)}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3">
                        <button
                          onClick={e => { e.stopPropagation(); handleWatch(a.symbol); }}
                          className={clsx(
                            'text-xs px-2 py-1 rounded-lg border transition-colors',
                            watchlist.some(w => w.asset_symbol === a.symbol)
                              ? 'text-amber-400 bg-amber-400/10 border-amber-400/20'
                              : 'text-slate-600 border-transparent hover:border-white/10'
                          )}
                        >
                          {watchlist.some(w => w.asset_symbol === a.symbol) ? '★ Watching' : '☆ Watch'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Bottom: market chart + news */}
          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-5">
              <MarketOverview assets={assets} />
            </div>
            <div className="col-span-7">
              <NewsFeed news={news} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}