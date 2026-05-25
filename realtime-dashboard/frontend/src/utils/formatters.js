export const formatPrice = (price) => {
  if (price === undefined || price === null) return '—';
  if (price < 0.0001) return `$${price.toFixed(8)}`;
  if (price < 0.01)   return `$${price.toFixed(6)}`;
  if (price < 1)      return `$${price.toFixed(4)}`;
  if (price < 100)    return `$${price.toFixed(2)}`;
  return new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD',
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(price);
};

export const formatChange = (val) => {
  if (val === undefined || val === null) return '—';
  return `${val >= 0 ? '+' : ''}${val.toFixed(2)}%`;
};

export const formatVolume = (vol) => {
  if (!vol && vol !== 0) return '—';
  if (vol >= 1e12) return `$${(vol / 1e12).toFixed(2)}T`;
  if (vol >= 1e9)  return `$${(vol / 1e9).toFixed(2)}B`;
  if (vol >= 1e6)  return `$${(vol / 1e6).toFixed(2)}M`;
  if (vol >= 1e3)  return `$${(vol / 1e3).toFixed(2)}K`;
  return `$${vol.toFixed(2)}`;
};

export const formatNumber = (n) => {
  if (n === undefined || n === null) return '—';
  return new Intl.NumberFormat('en-US').format(n);
};

export const formatTime = (iso) => {
  if (!iso) return '';
  return new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
};

export const formatDate = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  const now = new Date();
  const diff = (now - d) / 1000;
  if (diff < 60)   return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400)return `${Math.floor(diff / 3600)}h ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export const formatPnl = (pnl) => {
  if (pnl === undefined || pnl === null) return '—';
  const sign = pnl >= 0 ? '+' : '';
  return `${sign}${formatVolume(Math.abs(pnl)).replace('$', '')}`;
};

export const getAssetColor = (symbol) => {
  const map = {
    BTC:'#F7931A', ETH:'#627EEA', SOL:'#9945FF', BNB:'#F3BA2F',
    ADA:'#0033AD', DOGE:'#C2A633', AVAX:'#E84142', LINK:'#2A5ADA',
    AAPL:'#6B7280', TSLA:'#CC0000', NVDA:'#76B900', MSFT:'#00A4EF',
  };
  return map[symbol] || '#22c55e';
};

export const getSentimentLabel = (s) => {
  if (s >= 0.7) return { label: 'Very Bullish', color: '#22c55e' };
  if (s >= 0.55) return { label: 'Bullish',    color: '#4ade80' };
  if (s >= 0.45) return { label: 'Neutral',    color: '#f59e0b' };
  if (s >= 0.3)  return { label: 'Bearish',    color: '#f87171' };
  return             { label: 'Very Bearish',  color: '#ef4444' };
};

export const timeAgo = (iso) => formatDate(iso);