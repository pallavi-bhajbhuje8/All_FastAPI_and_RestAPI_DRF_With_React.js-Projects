import { useEffect, useRef, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { WS_URL } from '@utils/constants';
import { addNotification } from '@store/notificationSlice';

export const useWebSocket = (path) => {
  const socketRef = useRef(null);
  const dispatch = useDispatch();
  const reconnectAttemptsRef = useRef(0);
  const maxReconnectAttempts = 5;

  const connect = useCallback(() => {
    const token = localStorage.getItem('access_token');
    if (!token) return;

    const wsUrl = `${WS_URL}${path}?token=${token}`;
    socketRef.current = new WebSocket(wsUrl);

    socketRef.current.onopen = () => {
      console.log('✅ WebSocket connected:', path);
      reconnectAttemptsRef.current = 0;
    };

    socketRef.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      if (data.type === 'notification') {
        dispatch(addNotification(data.notification));
      }
    };

    socketRef.current.onerror = (error) => {
      console.error('❌ WebSocket error:', error);
    };

    socketRef.current.onclose = () => {
      console.log('🔌 WebSocket disconnected:', path);
      
      if (reconnectAttemptsRef.current < maxReconnectAttempts) {
        reconnectAttemptsRef.current++;
        const delay = Math.min(1000 * Math.pow(2, reconnectAttemptsRef.current), 30000);
        setTimeout(connect, delay);
      }
    };
  }, [path, dispatch]);

  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.close();
      socketRef.current = null;
    }
  }, []);

  const send = useCallback((data) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify(data));
    }
  }, []);

  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);

  return { send, disconnect };
};