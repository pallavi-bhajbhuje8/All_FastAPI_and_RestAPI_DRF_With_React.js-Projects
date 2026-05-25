// src/hooks/useNotifications.js
import { useState, useEffect, useRef, useCallback } from 'react';

const useNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const intervalRef = useRef(null);
  const isMountedRef = useRef(true);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const token = localStorage.getItem('access_token') 
                 || localStorage.getItem('token');

      const response = await fetch('/api/notifications/unread_count/', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      // ✅ Stop polling if endpoint not found
      if (response.status === 404) {
        console.warn('Notifications endpoint not found - stopping polling');
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
        return;
      }

      const data = await response.json();
      if (isMountedRef.current) {
        setUnreadCount(data.count || 0);
      }
    } catch (err) {
      console.error('Failed to fetch unread count:', err);
    }
  }, []);

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('access_token') 
                 || localStorage.getItem('token');

      const response = await fetch('/api/notifications/', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

      const data = await response.json();
      if (isMountedRef.current) {
        setNotifications(data.results || data);
      }
    } catch (err) {
      if (isMountedRef.current) {
        setError(err.message);
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  const markAllRead = useCallback(async () => {
    try {
      const token = localStorage.getItem('access_token') 
                 || localStorage.getItem('token');

      await fetch('/api/notifications/mark_all_read/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      setUnreadCount(0);
      setNotifications(prev =>
        prev.map(n => ({ ...n, is_read: true }))
      );
    } catch (err) {
      console.error('Failed to mark all read:', err);
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;

    fetchUnreadCount();
    fetchNotifications();

    // ✅ Poll every 60 seconds
    intervalRef.current = setInterval(() => {
      fetchUnreadCount();
    }, 60000);

    return () => {
      isMountedRef.current = false;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [fetchUnreadCount, fetchNotifications]);

  return {
    notifications,
    unreadCount,
    loading,
    error,
    fetchNotifications,
    fetchUnreadCount,
    markAllRead,
  };
};

// ✅ BOTH exports so it works either way
export { useNotifications };        // named export
export default useNotifications;    // default export