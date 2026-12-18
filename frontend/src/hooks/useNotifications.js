import { useCallback, useEffect, useMemo, useState } from 'react';
import { notificationService } from '../services/notificationService';
import { extractErrorMessage } from '../services/api';

export function useNotifications(autoLoad = true) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(autoLoad);
  const [error, setError] = useState('');

  const fetchNotifications = useCallback(async (params = {}) => {
    setLoading(true);
    setError('');
    try {
      const data = await notificationService.getNotifications(params);
      const list = Array.isArray(data) ? data : data?.items || data?.notifications || [];
      setNotifications(list);
    } catch (err) {
      const msg = extractErrorMessage(err, 'Unable to load notifications.');
      if (msg) setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (autoLoad) {
      fetchNotifications();
    }
  }, [autoLoad, fetchNotifications]);

  const markAsRead = useCallback(async (id) => {
    await notificationService.markAsRead(id);
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, is_read: true, read: true } : item))
    );
  }, []);

  const markAllAsRead = useCallback(async () => {
    await notificationService.markAllAsRead();
    setNotifications((prev) => prev.map((item) => ({ ...item, is_read: true, read: true })));
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !(n.is_read ?? n.read)).length,
    [notifications]
  );

  return {
    notifications,
    unreadCount,
    loading,
    error,
    refetch: fetchNotifications,
    markAsRead,
    markAllAsRead,
  };
}
