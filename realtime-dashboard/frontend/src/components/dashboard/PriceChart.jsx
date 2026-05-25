import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Area, AreaChart, CartesianGrid } from 'recharts';
import { useState, useEffect } from 'react';
import { formatPrice, getAssetColor } from '../../utils/formatters';
import { formatTime } from '../../utils/formatters';

const generateHistory = (currentPrice, points = 50) => {
  const data = [];
  let price = currentPrice * 0.95;
  const now = Date.now();
  for (let i = points; i >= 0; i--) {
    price = Math.max(0.001, price * (1 + (Math.random() - 0.48) * 0.008));
    data.push({
      time: new Date(now - i * 60000 * 5).toISOString(),
      price: parseFloat(price.toFixed(price < 1 ? 6 : 2)),
      volume: Math.floor(Math.random() * 1000000),
    });
  }
  return data;
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-xl p-3 border border-white/10 text-xs">
      <p className="text-slate-400 font-body mb-1">{formatTime(label)}</p>
      <p className="text-white font-mono font-bold">{formatPrice(payload[0]?.value)}</p>
    </div>
  );
};

export default function PriceChart({ asset, livePrice }) {
  const [history, setHistory] = useState([]);
  const color = getAssetColor(asset?.symbol || 'BTC');
  const isUp = (asset?.change_pct ?? 0) >= 0;
  const lineColor = isUp ? '#22c55e' : '#ef4444';

  useEffect(() => {
    if (asset) setHistory(generateHistory(asset.price));
  }, [asset?.symbol]);

  useEffect(() => {
    if (livePrice && history.length > 0) {
      setHistory(prev => {
        const updated = [...prev.slice(1), {
          time: new Date().toISOString(),
          price: livePrice,
          volume: Math.floor(Math.random() * 1000000),
        }];
        return updated;
      });
    }
  }, [livePrice]);

  if (!asset || history.length === 0) return (
    <div className="h-48 flex items-center justify-center text-slate-600 text-sm">No data</div>
  );

  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={history} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id={`grad-${asset.symbol}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={lineColor} stopOpacity={0.2} />
            <stop offset="95%" stopColor={lineColor} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
        <XAxis dataKey="time" hide />
        <YAxis domain={['auto', 'auto']} hide />
        <Tooltip content={<CustomTooltip />} />
        <Area
          type="monotoneX"
          dataKey="price"
          stroke={lineColor}
          strokeWidth={2}
          fill={`url(#grad-${asset.symbol})`}
          dot={false}
          activeDot={{ r: 4, fill: lineColor, stroke: '#020617', strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}