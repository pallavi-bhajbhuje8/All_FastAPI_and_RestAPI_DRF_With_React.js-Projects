import { useState, useEffect, useCallback } from 'react';
import { TrendingUp, TrendingDown, Plus, Bell, Download, RefreshCw } from 'lucide-react';
import Header           from '../components/layout/Header';
import SignalCard       from '../components/trading/SignalCard';
import LiveTradeFeed    from '../components/trading/LiveTradeFeed';
import EconomicCalendar from '../components/trading/EconomicCalendar';
import FearGreedGauge   from '../components/dashboard/FearGreedGauge';
import { tradingAPI, exportToCSV } from '../services/api';
import { useNotifications }        from '../hooks/useNotifications';
import { formatPrice }             from '../utils/formatters';
import LoadingSpinner              from '../components/ui/LoadingSpinner';
import clsx                        from 'clsx';

export default function Trading() {
  const { addToast }        = useNotifications();
  const [signals, setSignals]   = useState([]);
  const [trades, setTrades]     = useState([]);
  const [alerts, setAlerts]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [activeTab, setActiveTab] = useState('signals');
  const [showAddTrade, setShowAddTrade] = useState(false);
  const [showAddAlert, setShowAddAlert] = useState(false);
  const [tradeForm, setTradeForm] = useState({ symbol:'BTC', type:'BUY', quantity:'', price:'' });
  const [alertForm, setAlertForm] = useState({ symbol:'BTC', target_price:'', direction:'above', note:'' });

  const load = useCallback(async () => {
    try {
      const [sRes, tRes, aRes] = await Promise.all([
        tradingAPI.signals(),
        tradingAPI.trades(),
        tradingAPI.alerts(),
      ]);
      setSignals(sRes.data);
      setTrades(tRes.data);
      setAlerts(aRes.data);
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  // Auto-refresh signals every 10s
  useEffect(() => {
    const t = setInterval(() => {
      tradingAPI.signals().then(r => setSignals(r.data)).catch(() => {});
    }, 10000);
    return () => clearInterval(t);
  }, []);

  const handleAddTrade = async () => {
    try {
      const res = await tradingAPI.addTrade({
        symbol:   tradeForm.symbol,
        type:     tradeForm.type,
        quantity: parseFloat(tradeForm.quantity),
        price:    parseFloat(tradeForm.price),
      });
      addToast({ title: 'Trade Executed', message: `Fee: $${res.data.fee}`, notif_type: 'success' });
      setShowAddTrade(false);
      setTradeForm({ symbol:'BTC', type:'BUY', quantity:'', price:'' });
      await load();
    } catch (err) {
      addToast({ title: 'Trade Failed', message: err.response?.data?.detail || 'Error', notif_type: 'error' });
    }
  };

  const handleAddAlert = async () => {
    try {
      await tradingAPI.addAlert({
        symbol:       alertForm.symbol,
        target_price: parseFloat(alertForm.target_price),
        direction:    alertForm.direction,
        note:         alertForm.note,
      });
      addToast({ title: 'Alert Set', message: `${alertForm.symbol} ${alertForm.direction} ${formatPrice(parseFloat(alertForm.target_price))}`, notif_type: 'success' });
      setShowAddAlert(false);
      setAlertForm({ symbol:'BTC', target_price:'', direction:'above', note:'' });
      await load();
    } catch {}
  };

  const handleDelAlert = async (id) => {
    try {
      await tradingAPI.delAlert(id);
      setAlerts(p => p.filter(a => a.id !== id));
      addToast({ title: 'Alert Removed', message: '', notif_type: 'info' });
    } catch {}
  };

  if (loading) return (
    <div className="flex-1 flex items-center justify-center">
      <LoadingSpinner size="lg" label="Loading trading data..." />
    </div>
  );

  const buySignals  = signals.filter(s => s.signal === 'BUY').length;
  const sellSignals = signals.filter(s => s.signal === 'SELL').length;

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header
        title="Trading Intelligence"
        subtitle={`${buySignals} BUY · ${sellSignals} SELL · ${signals.length - buySignals - sellSignals} HOLD signals`}
        wsStatus={true}
      />

      <div className="flex-1 overflow-y-auto">
        {/* Top row */}
        <div className="px-6 pt-5 pb-4 grid grid-cols-4 gap-4">
          {[
            { label: 'Total Signals',  value: signals.length,  color: '#8b5cf6', desc: 'tracked assets' },
            { label: 'BUY Signals',    value: buySignals,       color: '#22c55e', desc: 'long opportunities' },
            { label: 'SELL Signals',   value: sellSignals,      color: '#ef4444', desc: 'exit positions' },
            { label: 'Active Alerts',  value: alerts.length,    color: '#f59e0b', desc: 'price alerts set' },
          ].map(s => (
            <div key={s.label} className="card flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center font-display font-black text-lg"
                style={{ background: `${s.color}15`, color: s.color }}>
                {s.value}
              </div>
              <div>
                <p className="text-white font-display font-bold text-sm">{s.label}</p>
                <p className="text-slate-500 text-xs font-body">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="px-6 pb-6 grid grid-cols-12 gap-5">
          {/* Main content */}
          <div className="col-span-8 space-y-5">
            {/* Tabs */}
            <div className="flex items-center justify-between">
              <div className="flex gap-1 glass rounded-xl p-1">
                {['signals', 'trades', 'alerts'].map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={clsx(
                      'px-4 py-2 rounded-lg text-sm font-body capitalize transition-all',
                      activeTab === tab ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/25' : 'text-slate-400 hover:text-white'
                    )}
                  >{tab}</button>
                ))}
              </div>

              <div className="flex gap-2">
                {activeTab === 'trades' && (
                  <>
                    <button onClick={() => exportToCSV(trades, 'trades.csv')} className="btn-ghost text-xs">
                      <Download className="w-3.5 h-3.5" /> Export
                    </button>
                    <button onClick={() => setShowAddTrade(true)} className="btn-primary text-xs py-2">
                      <Plus className="w-3.5 h-3.5" /> New Trade
                    </button>
                  </>
                )}
                {activeTab === 'alerts' && (
                  <button onClick={() => setShowAddAlert(true)} className="btn-primary text-xs py-2">
                    <Bell className="w-3.5 h-3.5" /> New Alert
                  </button>
                )}
                {activeTab === 'signals' && (
                  <button onClick={load} className="btn-ghost text-xs">
                    <RefreshCw className="w-3.5 h-3.5" /> Refresh
                  </button>
                )}
              </div>
            </div>

            {/* Signals grid */}
            {activeTab === 'signals' && (
              <div className="grid grid-cols-3 gap-4">
                {signals.map(s => (
                  <SignalCard key={s.symbol} signal={s} />
                ))}
              </div>
            )}

            {/* Trades table */}
            {activeTab === 'trades' && (
              <div className="card">
                {showAddTrade && (
                  <div className="glass-md rounded-xl p-4 mb-4 border border-white/[0.08] animate-fade-in">
                    <h4 className="font-display font-bold text-white text-sm mb-3">Execute Trade</h4>
                    <div className="grid grid-cols-4 gap-3">
                      <select value={tradeForm.symbol} onChange={e => setTradeForm(p => ({...p, symbol: e.target.value}))} className="input-field text-sm py-2">
                        {signals.map(s => <option key={s.symbol} value={s.symbol}>{s.symbol}</option>)}
                      </select>
                      <select value={tradeForm.type} onChange={e => setTradeForm(p => ({...p, type: e.target.value}))} className="input-field text-sm py-2">
                        <option value="BUY">BUY</option>
                        <option value="SELL">SELL</option>
                      </select>
                      <input value={tradeForm.quantity} onChange={e => setTradeForm(p => ({...p, quantity: e.target.value}))} placeholder="Quantity" type="number" step="any" min="0" className="input-field text-sm py-2" />
                      <input value={tradeForm.price} onChange={e => setTradeForm(p => ({...p, price: e.target.value}))} placeholder="Price $" type="number" step="any" min="0" className="input-field text-sm py-2" />
                    </div>
                    <div className="flex gap-2 mt-3">
                      <button onClick={handleAddTrade} className="btn-primary text-xs py-2">Execute</button>
                      <button onClick={() => setShowAddTrade(false)} className="btn-ghost text-xs py-2">Cancel</button>
                    </div>
                  </div>
                )}

                {trades.length === 0 ? (
                  <div className="flex flex-col items-center py-12 text-slate-600">
                    <TrendingUp className="w-8 h-8 mb-3 opacity-30" />
                    <p className="font-body text-sm">No trades yet</p>
                    <button onClick={() => setShowAddTrade(true)} className="btn-primary mt-4 text-sm">
                      Execute First Trade
                    </button>
                  </div>
                ) : (
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/[0.06]">
                        {['Asset','Type','Qty','Price','Total','Fee','Date'].map(h => (
                          <th key={h} className="pb-3 pr-4 text-left text-xs text-slate-500 font-display font-semibold uppercase tracking-wide">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.04]">
                      {trades.map(t => (
                        <tr key={t.id} className="hover:bg-white/[0.02] transition-colors">
                          <td className="py-3 pr-4 font-mono font-bold text-white">{t.symbol}</td>
                          <td className="py-3 pr-4">
                            <span className={clsx('text-xs font-mono font-bold px-2 py-0.5 rounded-md', t.type === 'BUY' ? 'text-brand-400 bg-brand-400/10' : 'text-red-400 bg-red-400/10')}>
                              {t.type}
                            </span>
                          </td>
                          <td className="py-3 pr-4 font-mono text-slate-300 text-xs">{t.quantity}</td>
                          <td className="py-3 pr-4 font-mono text-slate-300 text-xs">{formatPrice(t.price)}</td>
                          <td className="py-3 pr-4 font-mono text-white text-xs">{formatPrice(t.total)}</td>
                          <td className="py-3 pr-4 font-mono text-slate-500 text-xs">${t.fee}</td>
                          <td className="py-3 text-slate-500 font-mono text-xs">
                            {new Date(t.created_at).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {/* Alerts */}
            {activeTab === 'alerts' && (
              <div className="card">
                {showAddAlert && (
                  <div className="glass-md rounded-xl p-4 mb-4 border border-white/[0.08] animate-fade-in">
                    <h4 className="font-display font-bold text-white text-sm mb-3">Create Price Alert</h4>
                    <div className="grid grid-cols-4 gap-3">
                      <select value={alertForm.symbol} onChange={e => setAlertForm(p => ({...p, symbol: e.target.value}))} className="input-field text-sm py-2">
                        {signals.map(s => <option key={s.symbol} value={s.symbol}>{s.symbol}</option>)}
                      </select>
                      <select value={alertForm.direction} onChange={e => setAlertForm(p => ({...p, direction: e.target.value}))} className="input-field text-sm py-2">
                        <option value="above">Price Above</option>
                        <option value="below">Price Below</option>
                      </select>
                      <input value={alertForm.target_price} onChange={e => setAlertForm(p => ({...p, target_price: e.target.value}))} placeholder="Target Price $" type="number" step="any" min="0" className="input-field text-sm py-2" />
                      <input value={alertForm.note} onChange={e => setAlertForm(p => ({...p, note: e.target.value}))} placeholder="Note (optional)" className="input-field text-sm py-2" />
                    </div>
                    <div className="flex gap-2 mt-3">
                      <button onClick={handleAddAlert} className="btn-primary text-xs py-2">Set Alert</button>
                      <button onClick={() => setShowAddAlert(false)} className="btn-ghost text-xs py-2">Cancel</button>
                    </div>
                  </div>
                )}

                {alerts.length === 0 ? (
                  <div className="flex flex-col items-center py-12 text-slate-600">
                    <Bell className="w-8 h-8 mb-3 opacity-30" />
                    <p className="font-body text-sm">No alerts set</p>
                    <button onClick={() => setShowAddAlert(true)} className="btn-primary mt-4 text-sm">
                      Create First Alert
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {alerts.map(alert => (
                      <div key={alert.id} className="flex items-center gap-4 p-3 rounded-xl glass-md border border-white/[0.06] hover:border-white/10 transition-colors">
                        <div className={clsx('p-2 rounded-lg', alert.direction === 'above' ? 'bg-brand-400/10' : 'bg-red-400/10')}>
                          {alert.direction === 'above'
                            ? <TrendingUp className="w-4 h-4 text-brand-400" />
                            : <TrendingDown className="w-4 h-4 text-red-400" />}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-white">{alert.symbol}</span>
                            <span className="text-slate-500 text-xs font-body">{alert.direction}</span>
                            <span className="font-mono text-brand-400 font-semibold">{formatPrice(alert.target_price)}</span>
                          </div>
                          {alert.note && <p className="text-xs text-slate-500 font-body mt-0.5">{alert.note}</p>}
                        </div>
                        <span className={clsx('text-xs px-2 py-0.5 rounded-md font-mono', alert.triggered ? 'text-brand-400 bg-brand-400/10' : 'text-slate-500 bg-white/[0.04]')}>
                          {alert.triggered ? 'Triggered' : 'Active'}
                        </span>
                        <button onClick={() => handleDelAlert(alert.id)} className="text-slate-600 hover:text-red-400 transition-colors text-xs">✕</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right sidebar */}
          <div className="col-span-4 space-y-4">
            <FearGreedGauge />
            <LiveTradeFeed />
            <EconomicCalendar />
          </div>
        </div>
      </div>
    </div>
  );
}