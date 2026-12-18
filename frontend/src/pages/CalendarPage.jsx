import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';
import { progressService } from '../services/progressService';
import { extractErrorMessage } from '../services/api';
import { formatDate, formatTimeOnly, getMonthGridDays, isSameDay } from '../utils/dateUtils';
import DashboardLayout from '../components/layout/DashboardLayout';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function CalendarPage() {
  const today = new Date();
  const [cursor, setCursor] = useState({ year: today.getFullYear(), month: today.getMonth() });
  const [selectedDay, setSelectedDay] = useState(today);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadEvents = useCallback(
    async (signal) => {
      setLoading(true);
      setError('');
      try {
        const res = await progressService.getCalendarEvents(
          { year: cursor.year, month: cursor.month + 1 },
          signal
        );
        const list = Array.isArray(res) ? res : res?.events || res?.items || [];
        setEvents(list);
      } catch (err) {
        const msg = extractErrorMessage(err, 'Unable to load calendar events.');
        if (msg) setError(msg);
      } finally {
        setLoading(false);
      }
    },
    [cursor]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadEvents(controller.signal);
    return () => controller.abort();
  }, [loadEvents]);

  const cells = useMemo(() => getMonthGridDays(cursor.year, cursor.month), [cursor]);
  const monthLabel = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(
    new Date(cursor.year, cursor.month, 1)
  );

  const selectedDayEvents = useMemo(
    () => events.filter((ev) => isSameDay(ev.date || ev.start_date || ev.scheduled_date, selectedDay)),
    [events, selectedDay]
  );

  function shiftMonth(delta) {
    setCursor((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  }

  return (
    <DashboardLayout>
      <div className="page-header">
        <div>
          <span className="eyebrow">Temporal Overview</span>
          <h1 className="page-header__title">Academic Calendar</h1>
          <p className="page-header__subtitle">
            View scheduled study blocks, goal deadlines, and planned assessments across the month.
          </p>
        </div>

        <div className="page-header__actions">
          <Button variant="secondary" size="sm" icon={<ChevronLeft size={15} />} onClick={() => shiftMonth(-1)} aria-label="Previous month" />
          <span style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-lg)', minWidth: 150, textAlign: 'center' }}>
            {monthLabel}
          </span>
          <Button variant="secondary" size="sm" icon={<ChevronRight size={15} />} onClick={() => shiftMonth(1)} aria-label="Next month" />
        </div>
      </div>

      {error && (
        <div className="error-banner" style={{ marginBottom: 'var(--space-5)' }} role="alert">
          <span>{error}</span>
          <Button variant="secondary" size="sm" icon={<RefreshCw size={14} />} onClick={() => loadEvents()}>
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <Loader label="Loading calendar schedule..." />
      ) : (
        <div className="editorial-split">
          <div className="table-scroll">
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, minmax(76px, 1fr))',
                borderBottom: '1px solid var(--border-hairline)',
                backgroundColor: 'var(--bg-subtle)',
              }}
            >
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  style={{
                    padding: '8px 10px',
                    fontSize: 'var(--text-xs)',
                    fontWeight: 600,
                    color: 'var(--text-muted)',
                    textTransform: 'uppercase',
                  }}
                >
                  {day}
                </div>
              ))}
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(7, minmax(76px, 1fr))',
              }}
            >
              {cells.map((cell, idx) => {
                const dayEvents = events.filter((ev) =>
                  isSameDay(ev.date || ev.start_date || ev.scheduled_date, cell.date)
                );
                const isSelected = isSameDay(cell.date, selectedDay);
                const isToday = isSameDay(cell.date, today);

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedDay(cell.date)}
                    style={{
                      minHeight: 86,
                      padding: 8,
                      textAlign: 'left',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      backgroundColor: isSelected
                        ? 'var(--color-forest-soft)'
                        : cell.inCurrentMonth
                        ? 'var(--bg-surface)'
                        : 'var(--bg-canvas)',
                      border: '0',
                      borderRight: '1px solid var(--border-hairline)',
                      borderBottom: '1px solid var(--border-hairline)',
                      cursor: 'pointer',
                      opacity: cell.inCurrentMonth ? 1 : 0.55,
                    }}
                  >
                    <span
                      className="tabular-nums"
                      style={{
                        fontSize: 'var(--text-xs)',
                        fontWeight: isToday || isSelected ? 700 : 500,
                        color: isToday ? 'var(--color-terracotta)' : 'var(--text-primary)',
                      }}
                    >
                      {cell.date.getDate()}
                    </span>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                      {dayEvents.slice(0, 2).map((ev, eIdx) => (
                        <span
                          key={eIdx}
                          style={{
                            fontSize: 10,
                            padding: '1px 5px',
                            borderRadius: 3,
                            backgroundColor:
                              ev.type === 'deadline'
                                ? 'var(--color-terracotta-soft)'
                                : 'var(--color-olive-soft)',
                            color: 'var(--text-primary)',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {ev.title}
                        </span>
                      ))}
                      {dayEvents.length > 2 && (
                        <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                          +{dayEvents.length - 2} more
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <aside className="surface-paper" style={{ padding: 'var(--space-5)' }}>
            <span className="eyebrow">Selected Day</span>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-xl)', marginTop: 2 }}>
              {formatDate(selectedDay, { weekday: 'long', month: 'long', day: 'numeric' })}
            </h2>

            {selectedDayEvents.length === 0 ? (
              <div style={{ marginTop: 'var(--space-5)', color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>
                <CalendarIcon size={18} style={{ marginBottom: 6 }} />
                No scheduled tasks or deadlines on this date.
              </div>
            ) : (
              <ul style={{ listStyle: 'none', margin: 'var(--space-4) 0 0', padding: 0 }}>
                {selectedDayEvents.map((ev, idx) => (
                  <li
                    key={ev.id || idx}
                    style={{
                      padding: 'var(--space-3) 0',
                      borderTop: '1px solid var(--border-hairline)',
                    }}
                  >
                    <span className={`badge badge--${ev.type === 'deadline' ? 'terracotta' : 'forest'}`}>
                      {ev.type || 'Study Session'}
                    </span>
                    <div style={{ fontWeight: 500, fontSize: 'var(--text-sm)', marginTop: 4 }}>
                      {ev.title}
                    </div>
                    {ev.start_time && (
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 2 }}>
                        {formatTimeOnly(ev.start_time)}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>
      )}
    </DashboardLayout>
  );
}

export default CalendarPage;
