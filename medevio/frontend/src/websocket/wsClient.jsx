const WS_URL = 'ws://localhost:8000/ws';
let socket = null;
let reconnectTimer = null;
let reconnectAttempts = 0;
const MAX_RECONNECT = 5;
const listeners = new Map();

export const wsClient = {
  connect(userId, token, onMessage) {
    if (socket && socket.readyState === WebSocket.OPEN) return;

    const url = `${WS_URL}/${userId}?token=${token}`;
    socket = new WebSocket(url);

    socket.onopen = () => {
      console.log('✅ WebSocket connected');
      reconnectAttempts = 0;
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (onMessage) onMessage(data);
        const eventListeners = listeners.get(data.event) || [];
        eventListeners.forEach(cb => cb(data));
      } catch (e) {
        console.error('WS parse error:', e);
      }
    };

    socket.onclose = (event) => {
      console.log('❌ WebSocket disconnected', event.code);
      socket = null;
      if (reconnectAttempts < MAX_RECONNECT && event.code !== 4001) {
        const delay = Math.min(1000 * Math.pow(2, reconnectAttempts), 30000);
        reconnectAttempts++;
        console.log(`🔄 Reconnecting in ${delay}ms (attempt ${reconnectAttempts})`);
        reconnectTimer = setTimeout(() => {
          wsClient.connect(userId, token, onMessage);
        }, delay);
      }
    };

    socket.onerror = (error) => {
      console.error('WS error:', error);
    };
  },

  disconnect() {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
    reconnectAttempts = MAX_RECONNECT;
    if (socket) {
      socket.close();
      socket = null;
    }
  },

  send(event, data) {
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ event, ...data }));
      return true;
    }
    return false;
  },

  on(event, callback) {
    if (!listeners.has(event)) listeners.set(event, []);
    listeners.get(event).push(callback);
    return () => this.off(event, callback);
  },

  off(event, callback) {
    const cbs = listeners.get(event) || [];
    listeners.set(event, cbs.filter(cb => cb !== callback));
  },

  isConnected() {
    return socket && socket.readyState === WebSocket.OPEN;
  }
};