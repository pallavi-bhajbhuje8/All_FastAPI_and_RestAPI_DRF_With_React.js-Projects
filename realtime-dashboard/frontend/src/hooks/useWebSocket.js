import { useEffect, useRef, useCallback } from 'react';
import { RealtimeWS } from '../services/websocket';

export function useWebSocket({ endpoint, room, onMessage, enabled = true }) {
  const wsRef      = useRef(null);
  const token      = localStorage.getItem('token');
  // Stable ref for onMessage — prevents reconnects on re-render
  const msgHandler = useRef(onMessage);

  useEffect(() => {
    msgHandler.current = onMessage;
  }, [onMessage]);

  const send = useCallback((data) => {
    return wsRef.current?.send(data) ?? false;
  }, []);

  useEffect(() => {
    // Don't connect if no token or disabled
    if (!enabled || !token) {
      console.warn(`[WS] Skipping ${endpoint}: enabled=${enabled} token=${!!token}`);
      return;
    }

    // Create stable handler that uses ref
    const stableHandler = (data) => msgHandler.current?.(data);

    const ws = new RealtimeWS({
      endpoint,
      token,
      room,
      onMessage: stableHandler,
      onOpen:    () => console.log(`[WS] ✅ Connected: ${endpoint}`),
      onClose:   () => console.log(`[WS] ❌ Disconnected: ${endpoint}`),
      onError:   () => console.warn(`[WS] ⚠️ Error: ${endpoint}`),
    });

    ws.connect();
    wsRef.current = ws;

    return () => {
      console.log(`[WS] 🧹 Cleanup: ${endpoint}`);
      ws.disconnect();
      wsRef.current = null;
    };

  // Only re-run if these stable values change
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endpoint, room, enabled, token]);

  return { send };
}