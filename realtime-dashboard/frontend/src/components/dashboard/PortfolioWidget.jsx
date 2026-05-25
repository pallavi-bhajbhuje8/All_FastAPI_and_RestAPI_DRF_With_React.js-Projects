import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Plus, Trash2, Briefcase } from 'lucide-react';
import { portfolioAPI } from '../../services/api';
import { formatPrice, formatVolume, formatChange } from '../../utils/formatters';
import clsx from 'clsx';

export default function PortfolioWidget({ assets }) {
  const [portfolio, setPortfolio] = useState({ positions: [], summary: {} });
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ symbol: '', quantity: '', avg_buy_price: '' });
  const [loading, setLoading] = useState(false);

  const load = async () => {
    try {
      const { data } = await portfolioAPI.get();
      // merge live prices
      const priceMap = {};
      assets.forEach(a => priceMap[a.symbol] = a.price);
      const positions = (data.positions || []).map(p => ({
        ...p,
        current_price: priceMap[p.symbol] || p.current_price,
        value: (priceMap[p.symbol] || p.current_price) * p.quantity,
        pnl: ((priceMap[p.symbol] || p.current_price) - p.avg_buy_price) * p.quantity,
        pnl_pct: (((priceMap[p.symbol] || p.current_price) - p.avg_buy_price) / p.avg_buy_price) * 100,
      }));
      const total_value = positions.reduce((s, p) => s + p.value, 0);
      const total_cost  = positions.reduce((s, p) => s + p.avg_buy_price * p.quantity, 0);
      setPortfolio({
        positions,
        summary: {
          total_value, total_cost,
          total_pnl:     total_value - total_cost,
          total_pnl_pct: total_cost > 0 ? ((total_value - total_cost) / total_cost) * 100 : 0,
        },
      });
    } catch {}
  };

  useEffect(() => { load(); }, [assets]);

  const handleAdd = async () => {
    if (!form.symbol || !form.quantity || !form.avg_buy_price) return;
    setLoading(true);
    try {
      await portfolioAPI.add({
        symbol: form.symbol.toUpperCase(),
        quantity: parseFloat(form.quantity),
        avg_buy_price: parseFloat(form.avg_buy_price),
      });
      setForm({ symbol: '', quantity: '', avg_buy_price: '' });
      setAdding(false);
      await load();
    } catch {}
    setLoading(false);
  };

  const handleRemove = async (symbol) => {
    try {
      await portfolioAPI.remove(symbol);
      await load();
    } catch {}
  };

  const { summary, positions } = portfolio;
  const isUp = (summary.total_pnl ?? 0) >= 0;

  return (
    <div className="card flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-purple-500/10">
            <Briefcase className="w-4 h-4 text-purple-400" />
          </div>
          <h3 className="font-display font-bold text-white text-sm">Portfolio</h3>
        </div>
        <button onClick={() => setAdding(p => !p)} className="btn-ghost py-1.5 px-3 text-xs">
          <Plus className="w-3.5 h-3.5" />
          Add
        </button>
      </div>

      {/* Summary */}
      {positions.length > 0 && (
        <div className="glass-md rounded-xl p-3 mb-4">
          <p className="text-xs text-slate-500 font-body mb-1">Total Value</p>
          <p className="font-mono font-bold text-white text-xl">
            {formatVolume(summary.total_value)}
          </p>
          <div className="flex items-center gap-2 mt-1">
            <span className={isUp ? 'badge-up' : 'badge-down'}>
              {isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {formatChange(summary.total_pnl_pct)}
            </span>
            <span className={clsx('text-xs font-mono', isUp ? 'text-brand-400' : 'text-red-400')}>
              {isUp ? '+' : ''}{formatVolume(summary.total_pnl)}
            </span>
          </div>
        </div>
      )}

      {/* Add form */}
      {adding && (
        <div className="glass-md rounded-xl p-3 mb-4 space-y-2 animate-fade-in">
          <select
            value={form.symbol}
            onChange={e => setForm(p => ({ ...p, symbol: e.target.value }))}
            className="input-field text-sm py-2"
          >
            <option value="">Select Asset</option>
            {assets.map(a => (
              <option key={a.symbol} value={a.symbol}>{a.symbol} — {a.name}</option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input
              value={form.quantity}
              onChange={e => setForm(p => ({ ...p, quantity: e.target.value }))}
              placeholder="Quantity" type="number" step="any" min="0"
              className="input-field text-sm py-2"
            />
            <input
              value={form.avg_buy_price}
              onChange={e => setForm(p => ({ ...p, avg_buy_price: e.target.value }))}
              placeholder="Avg Buy $" type="number" step="any" min="0"
              className="input-field text-sm py-2"
            />
          </div>
          <div className="flex gap-2">
            <button onClick={handleAdd} disabled={loading} className="btn-primary flex-1 py-2 text-xs">
              {loading ? '...' : 'Add Position'}
            </button>
            <button onClick={() => setAdding(false)} className="btn-ghost py-2 px-3 text-xs">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Positions */}
      <div className="flex-1 space-y-2 overflow-y-auto">
        {positions.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-24 text-slate-600">
            <Briefcase className="w-6 h-6 mb-2 opacity-30" />
            <p className="text-xs font-body">No positions yet</p>
          </div>
        ) : (
          positions.map(p => {
            const posUp = p.pnl >= 0;
            return (
              <div key={p.symbol}
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/[0.03] transition-colors group"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono font-bold text-white text-sm">{p.symbol}</span>
                    <span className={posUp ? 'badge-up' : 'badge-down'}>
                      {formatChange(p.pnl_pct)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-mono">
                    {p.quantity} × {formatPrice(p.avg_buy_price)}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono text-white text-sm">{formatVolume(p.value)}</p>
                  <p className={clsx('text-xs font-mono', posUp ? 'text-brand-400' : 'text-red-400')}>
                    {posUp ? '+' : ''}{formatVolume(Math.abs(p.pnl))}
                  </p>
                </div>
                <button
                  onClick={() => handleRemove(p.symbol)}
                  className="opacity-0 group-hover:opacity-100 text-red-500/60 hover:text-red-400 transition-all ml-1 shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}