import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';
import { formatPrice } from '../../utils/formatters';
import clsx from 'clsx';

const SYMBOLS = ['BTC','ETH','SOL','BNB','ADA','DOGE','AVAX','AAPL','TSLA','NVDA'];
const NAMES   = { BTC:'Bitcoin',ETH:'Ethereum',SOL:'Solana',BNB:'Binance',ADA:'Cardano',DOGE:'Dogecoin',AVAX:'Avalanche',AAPL:'Apple',TSLA:'Tesla',NVDA:'NVIDIA' };

function genTrade() {
  const symbol  = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
  const type    = Math.random() > 0.5 ? 'BUY' : 'SELL';
  const price   = Math.random() * 50000 + 100;
  const qty     = parseFloat((Math.random() * 2 + 0.01).toFixed(4));
  const traders = ['whale_01','satoshi42','moon_hodl','algo_bot','quant_x','degen_ape','smart_money'];
  return {
    id:      Date.now() + Math.random(),
    symbol, type, price: parseFloat(price.toFixed(2)),
    qty, total: parseFloat((price * qty).toFixed(2)),
    trader: traders[Math.floor(Math.random() * traders.length)],
    time: new Date().toISOString(),
  };
}

export default function LiveTradeFeed() {
  const [trades, setTrades] = useState(() => Array.from({ length: 8 }, genTrade));

  useEffect(() => {
    const interval = setInterval(() => {
      setTrades(prev => [genTrade(), ...prev].slice(0, 20));
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="card h-full flex flex-col">
      <div className="flex items-center justify-between mb-4 shrink-0">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Activity className="w-4 h-4 text-brand-400" />
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-brand-500
                             rounded-full animate-ping" />
          </div>
          <h3 className="font-display font-bold text-white text-sm">Live Trade Feed</h3>
        </div>
        <span className="text-xs text-slate-600 font-mono">Real-time</span>
      </div>

      <div className="flex-1 overflow-hidden relative">
        {/* Fade top */}
        <div className="absolute top-0 left-0 right-0 h-6 z-10
                        bg-gradient-to-b from-surface-800/80 to-transparent pointer-events-none" />

        <div className="overflow-y-auto h-full space-y-1 pr-1">
          {trades.map((trade, i) => (
            <div
              key={trade.id}
              className={clsx(
                'flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs',
                'transition-all duration-300',
                i === 0 ? 'animate-slide-up' : '',
                trade.type === 'BUY'
                  ? 'bg-brand-500/5 border border-brand-500/10'
                  : 'bg-red-500/5 border border-red-500/10'
              )}
            >
              {/* Direction */}
              <div className={clsx(
                'p-1 rounded shrink-0',
                trade.type === 'BUY' ? 'bg-brand-500/20' : 'bg-red-500/20'
              )}>
                {trade.type === 'BUY'
                  ? <TrendingUp  className="w-3 h-3 text-brand-400" />
                  : <TrendingDown className="w-3 h-3 text-red-400" />}
              </div>

              {/* Symbol */}
              <span className="font-mono font-bold text-white w-10 shrink-0">
                {trade.symbol}
              </span>

              {/* Type */}
              <span className={clsx(
                'font-mono font-bold w-8 shrink-0',
                trade.type === 'BUY' ? 'text-brand-400' : 'text-red-400'
              )}>
                {trade.type}
              </span>

              {/* Details */}
              <div className="flex-1 min-w-0">
                <span className="text-slate-400 font-mono">{trade.qty}</span>
                <span className="text-slate-600 mx-1">@</span>
                <span className="text-white font-mono">{formatPrice(trade.price)}</span>
              </div>

              {/* Total */}
              <span className="font-mono text-slate-300 shrink-0">
                ${(trade.total / 1000).toFixed(1)}K
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}