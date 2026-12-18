import React from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, CheckCircle2, Circle, Clock } from 'lucide-react';
import { formatTimeOnly, formatDeadlineRelative } from '../../utils/dateUtils';
import { formatDuration } from '../../utils/formatters';

export function TodayTasks({
  tasks = [],
  deadlines = [],
  onToggleTask,
  togglingId = null,
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <section className="surface-paper" style={{ padding: 'var(--space-5)' }}>
        <div className="section-heading-row" style={{ marginBottom: 'var(--space-3)' }}>
          <h2 className="section-heading" style={{ fontSize: 'var(--text-lg)' }}>
            Today&apos;s Study Schedule
          </h2>
          <Link to="/schedule" style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>
            Full schedule
          </Link>
        </div>

        {tasks.length === 0 ? (
          <div style={{ padding: 'var(--space-4) 0', color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>
            <CalendarClock size={18} style={{ marginBottom: 8, color: 'var(--color-olive)' }} />
            <p>No study sessions scheduled for today.</p>
            <Link
              to="/planner"
              style={{
                display: 'inline-block',
                marginTop: 8,
                fontSize: 'var(--text-xs)',
                fontWeight: 600,
              }}
            >
              Generate today&apos;s plan &rarr;
            </Link>
          </div>
        ) : (
          <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {tasks.map((task) => {
              const id = task.id || task.task_id;
              const isDone = Boolean(task.completed || task.status === 'completed');
              const isBusy = togglingId === id;
              return (
                <li
                  key={id}
                  style={{
                    padding: 'var(--space-3) 0',
                    borderTop: '1px solid var(--border-hairline)',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 'var(--space-3)',
                  }}
                >
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onToggleTask?.(task)}
                    aria-label={isDone ? `Mark "${task.title}" incomplete` : `Mark "${task.title}" complete`}
                    style={{
                      background: 'transparent',
                      border: 0,
                      padding: 2,
                      cursor: isBusy ? 'wait' : 'pointer',
                      color: isDone ? 'var(--color-forest)' : 'var(--text-muted)',
                      marginTop: 2,
                    }}
                  >
                    {isDone ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                  </button>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 'var(--text-sm)',
                        fontWeight: 500,
                        textDecoration: isDone ? 'line-through' : 'none',
                        color: isDone ? 'var(--text-muted)' : 'var(--text-primary)',
                      }}
                    >
                      {task.title}
                    </div>
                    <div
                      style={{
                        fontSize: 'var(--text-xs)',
                        color: 'var(--text-muted)',
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 'var(--space-2)',
                        marginTop: 2,
                      }}
                    >
                      {(task.scheduled_time || task.start_time) && (
                        <span>{formatTimeOnly(task.scheduled_time || task.start_time)}</span>
                      )}
                      {(task.duration_minutes || task.estimated_minutes) && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                          <Clock size={11} />
                          {formatDuration(task.duration_minutes || task.estimated_minutes)}
                        </span>
                      )}
                      {task.goal_title && <span>&middot; {task.goal_title}</span>}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section>
        <h2
          className="section-heading"
          style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-3)' }}
        >
          Upcoming Deadlines
        </h2>
        {deadlines.length === 0 ? (
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
            No upcoming deadlines recorded.
          </p>
        ) : (
          <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {deadlines.slice(0, 5).map((item, index) => (
              <li
                key={item.id || index}
                style={{
                  padding: 'var(--space-2) 0',
                  borderBottom: '1px solid var(--border-hairline)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 'var(--space-3)',
                  fontSize: 'var(--text-sm)',
                }}
              >
                <span style={{ fontWeight: 500 }}>{item.title}</span>
                <span className="badge badge--neutral">
                  {formatDeadlineRelative(item.deadline || item.due_date)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default TodayTasks;
