import React, { useMemo, useState } from 'react';
import { CheckCheck, RefreshCw } from 'lucide-react';
import { useNotifications } from '../hooks/useNotifications';
import { extractErrorMessage } from '../services/api';
import DashboardLayout from '../components/layout/DashboardLayout';
import NotificationList from '../components/notifications/NotificationList';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';
import { useToast } from '../components/common/Toast';

export function NotificationsPage() {
  const toast = useToast();
  const {
    notifications,
    unreadCount,
    loading,
    error,
    refetch,
    markAsRead,
    markAllAsRead,
  } = useNotifications(true);

  const [filter, setFilter] = useState('all');

  const filtered = useMemo(() => {
    if (filter === 'unread') {
      return notifications.filter((n) => !(n.is_read ?? n.read));
    }
    if (filter !== 'all') {
      return notifications.filter((n) => (n.type || n.category || '').toLowerCase() === filter);
    }
    return notifications;
  }, [notifications, filter]);

  async function handleMarkRead(id) {
    try {
      await markAsRead(id);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not update notification.'));
    }
  }

  async function handleMarkAllRead() {
    try {
      await markAllAsRead();
      toast.success('All notifications marked as read.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not mark all notifications as read.'));
    }
  }

  return (
    <DashboardLayout>
      <div className="page-header">
        <div>
          <span className="eyebrow">Alerts &amp; Summaries</span>
          <h1 className="page-header__title">Notifications</h1>
          <p className="page-header__subtitle">
            Stay ahead of upcoming deadlines, overdue tasks, study reminders, and weekly progress digests.
          </p>
        </div>
        <div className="page-header__actions">
          <Button
            variant="secondary"
            size="sm"
            disabled={unreadCount === 0}
            icon={<CheckCheck size={15} />}
            onClick={handleMarkAllRead}
          >
            Mark All Read ({unreadCount})
          </Button>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 'var(--space-5)' }}>
        {[
          { id: 'all', label: 'All' },
          { id: 'unread', label: 'Unread' },
          { id: 'deadline', label: 'Deadlines' },
          { id: 'overdue', label: 'Overdue' },
          { id: 'reminder', label: 'Reminders' },
          { id: 'milestone', label: 'Milestones' },
          { id: 'achievement', label: 'Achievements' },
        ].map((tab) => (
          <Button
            key={tab.id}
            variant={filter === tab.id ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setFilter(tab.id)}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {error && (
        <div className="error-banner" style={{ marginBottom: 'var(--space-5)' }} role="alert">
          <span>{error}</span>
          <Button variant="secondary" size="sm" icon={<RefreshCw size={14} />} onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <Loader label="Loading notifications..." />
      ) : (
        <NotificationList notifications={filtered} onMarkRead={handleMarkRead} />
      )}
    </DashboardLayout>
  );
}

export default NotificationsPage;
