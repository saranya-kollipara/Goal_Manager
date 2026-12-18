import React, { useState } from 'react';
import { AlertTriangle, CalendarClock, CheckCircle2, Circle, Clock } from 'lucide-react';
import { formatDate, formatTimeOnly, toISODateInput } from '../../utils/dateUtils';
import { formatDuration } from '../../utils/formatters';
import Button from '../common/Button';
import Input from '../common/Input';
import Modal from '../common/Modal';

export function DailySchedule({
  sessions = [],
  onToggleComplete,
  onReschedule,
  busyId = null,
}) {
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  const [savingReschedule, setSavingReschedule] = useState(false);

  function openReschedule(session) {
    setRescheduleTarget(session);
    setNewDate(toISODateInput(session.scheduled_date || session.date));
    setNewTime((session.start_time || '18:00').slice(0, 5));
  }

  async function submitReschedule(e) {
    e.preventDefault();
    if (!rescheduleTarget || !newDate) return;
    const id = rescheduleTarget.id || rescheduleTarget.task_id;
    setSavingReschedule(true);
    try {
      await onReschedule?.(id, { scheduled_date: newDate, start_time: newTime });
      setRescheduleTarget(null);
    } finally {
      setSavingReschedule(false);
    }
  }

  if (sessions.length === 0) {
    return (
      <div className="state-panel">
        <div className="state-panel__icon">
          <CalendarClock size={20} />
        </div>
        <h3 className="state-panel__title">No scheduled sessions in this view</h3>
        <p className="state-panel__body">
          Use the AI Study Planner to generate daily and weekly blocks aligned with your active goals.
        </p>
      </div>
    );
  }

  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {sessions.map((session) => {
          const id = session.id || session.task_id;
          const isDone = Boolean(session.completed || session.status === 'completed');
          const hasConflict = Boolean(session.has_conflict || session.conflict_reason);

          return (
            <article
              key={id}
              className="surface-paper"
              style={{
                padding: 'var(--space-4)',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 'var(--space-4)',
                borderLeft: hasConflict ? '3px solid var(--status-danger)' : undefined,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)', flex: '1 1 280px' }}>
                <button
                  type="button"
                  disabled={busyId === id}
                  onClick={() => onToggleComplete?.(session)}
                  aria-label={isDone ? `Reopen ${session.title}` : `Complete ${session.title}`}
                  style={{
                    background: 'transparent',
                    border: 0,
                    padding: 2,
                    marginTop: 2,
                    cursor: 'pointer',
                    color: isDone ? 'var(--color-forest)' : 'var(--text-muted)',
                  }}
                >
                  {isDone ? <CheckCircle2 size={19} /> : <Circle size={19} />}
                </button>

                <div>
                  <div
                    style={{
                      fontWeight: 600,
                      fontSize: 'var(--text-base)',
                      textDecoration: isDone ? 'line-through' : 'none',
                      color: isDone ? 'var(--text-muted)' : 'var(--text-primary)',
                    }}
                  >
                    {session.title}
                  </div>
                  <div
                    style={{
                      marginTop: 4,
                      fontSize: 'var(--text-xs)',
                      color: 'var(--text-secondary)',
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 'var(--space-3)',
                    }}
                  >
                    {(session.scheduled_date || session.date) && (
                      <span>{formatDate(session.scheduled_date || session.date)}</span>
                    )}
                    {session.start_time && <span>{formatTimeOnly(session.start_time)}</span>}
                    {(session.duration_minutes || session.estimated_minutes) && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={12} />
                        {formatDuration(session.duration_minutes || session.estimated_minutes)}
                      </span>
                    )}
                    {session.goal_title && <span className="badge badge--neutral">{session.goal_title}</span>}
                  </div>

                  {hasConflict && (
                    <div
                      style={{
                        marginTop: 6,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        fontSize: 'var(--text-xs)',
                        color: 'var(--status-danger)',
                      }}
                    >
                      <AlertTriangle size={13} />
                      {session.conflict_reason || 'Overlaps with another scheduled session'}
                    </div>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                {onReschedule && !isDone && (
                  <Button variant="secondary" size="sm" onClick={() => openReschedule(session)}>
                    Reschedule
                  </Button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <Modal
        isOpen={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        title="Reschedule Study Block"
        subtitle={rescheduleTarget?.title}
        size="sm"
      >
        <form onSubmit={submitReschedule} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <Input
            label="New date"
            type="date"
            value={newDate}
            onChange={(e) => setNewDate(e.target.value)}
            required
          />
          <Input
            label="Start time"
            type="time"
            value={newTime}
            onChange={(e) => setNewTime(e.target.value)}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-2)' }}>
            <Button variant="secondary" onClick={() => setRescheduleTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={savingReschedule}>
              Save New Time
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}

export default DailySchedule;
