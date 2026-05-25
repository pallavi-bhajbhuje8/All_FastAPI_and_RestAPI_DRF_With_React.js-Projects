import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  login:    (d) => api.post('/auth/login',    d),
  register: (d) => api.post('/auth/register', d),
  me:       ()  => api.get('/auth/me'),
};

export const assetsAPI = {
  list:        ()    => api.get('/assets/'),
  watchlist:   ()    => api.get('/assets/watchlist'),
  addWatch:    (d)   => api.post('/assets/watchlist', d),
  removeWatch: (sym) => api.delete(`/assets/watchlist/${sym}`),
};

export const portfolioAPI = {
  get:    ()    => api.get('/portfolio/'),
  add:    (d)   => api.post('/portfolio/', d),
  remove: (sym) => api.delete(`/portfolio/${sym}`),
};

export const chatAPI = {
  rooms:    ()  => api.get('/chat/rooms'),
  messages: (r) => api.get(`/chat/messages/${r}`),
};

export const notifAPI = {
  list:    ()   => api.get('/notifications/'),
  read:    (id) => api.patch(`/notifications/${id}/read`),
  readAll: ()   => api.patch('/notifications/read-all'),
};

export const usersAPI = {
  list:          ()  => api.get('/users/'),
  onlineCount:   ()  => api.get('/users/online-count'),
  updateProfile: (d) => api.patch('/users/profile', d),
};

export const newsAPI = {
  list: () => api.get('/news/'),
};

// ── Trading API ────────────────────────────────────────────
export const tradingAPI = {
  signals:   ()  => api.get('/trading/signals'),
  trades:    ()  => api.get('/trading/trades'),
  addTrade:  (d) => api.post('/trading/trades', d),
  alerts:    ()  => api.get('/trading/alerts'),
  addAlert:  (d) => api.post('/trading/alerts', d),
  delAlert:  (id)=> api.delete(`/trading/alerts/${id}`),
  fearGreed: ()  => api.get('/trading/fear-greed'),
  screener:  (p) => api.get('/trading/screener', { params: p }),
  calendar:  ()  => api.get('/trading/calendar'),
};

// ── Utility: Export to CSV ─────────────────────────────────
export const exportToCSV = (data, filename = 'export.csv') => {
  if (!data?.length) return;
  const headers = Object.keys(data[0]).join(',');
  const rows    = data.map(row =>
    Object.values(row).map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')
  );
  const csv  = [headers, ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

export default api;