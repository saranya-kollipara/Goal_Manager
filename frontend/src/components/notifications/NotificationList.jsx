import React from 'react';
import {
  AlertTriangle,
  Award,
  Bell,
  CalendarClock,
  Check,
  CheckCircle2,
  FileText,
} from 'lucide-react';
import { formatDateTime } from '../../utils/dateUtils';
import Button from '../common/Button';

const TYPE_META = {
  deadline: { icon: CalendarClock, badge: 'terracotta', label: 'Deadline' },
  overdue: { icon: AlertTriangle, badge: 'danger', label: 'Overdue' },
  reminder: { icon: Bell, badge: 'olive', label: 'Study Reminder' },
  milestone: { icon: CheckCircle2, badge: 'forest', label: 'Milestone' },
  summary: { icon: FileText, badge: 'neutral', label: 'Weekly Summary' },
  achievement: { icon: Award, badge: 'terracotta', label: 'Achievement' },
};

export function NotificationList({ notifications = [], onMarkRead }) {
  if (notifications.length === 0) {
    return (
      <div className="state-panel">
        <div className="state-panel__icon">
          <Bell size={20} />
        </div>
        <h2 className="state-panel__title">All caught up</h2>
        <p className="state-panel__body">
          No notifications match this filter. Upcoming deadlines, study reminders, and milestone completions will appear here.
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {notifications.map((item) => {
        const isRead = Boolean(item.is_read ?? item.read);
        const typeKey = (item.type || item.category || 'reminder').toLowerCase();
        const meta = TYPE_META[typeKey] || TYPE_META.reminder;
        const Icon = meta.icon;

        return (
          <article
            key={item.id}
            style={{
              padding: 'var(--space-4) var(--space-4)',
              borderTop: '1px solid var(--border-hairline)',
              backgroundColor: isRead ? 'transparent' : 'var(--bg-surface)',
              borderLeft: isRead ? '3px solid transparent' : '3px solid var(--color-forest)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: 'var(--space-4)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)', flex: '1 1 280px' }}>
              <span
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--color-forest)',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon size={16} />
              </span>

              <div>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <span className={`badge badge--${meta.badge}`}>{meta.label}</span>
                  {!isRead && <span className="badge badge--forest">Unread</span>}
                  {item.created_at && (
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                      {formatDateTime(item.created_at)}
                    </span>
                  )}
                </div>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-base)' }}>
                  {item.title}
                </h3>
                {item.message && (
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 4 }}>
                    {item.message}
                  </p>
                )}
              </div>
            </div>

            {!isRead && onMarkRead && (
              <Button
                variant="ghost"
                size="sm"
                icon={<Check size={14} />}
                onClick={() => onMarkRead(item.id)}
              >
                Mark read
              </Button>
            )}
          </article>
        );
      })}
    </div>
  );
}

export default NotificationList;
