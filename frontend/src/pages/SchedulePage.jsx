import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, Sparkles } from 'lucide-react';
import { plannerService } from '../services/plannerService';
import { extractErrorMessage } from '../services/api';
import DashboardLayout from '../components/layout/DashboardLayout';
import DailySchedule from '../components/planner/DailySchedule';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';
import { useToast } from '../components/common/Toast';

export function SchedulePage() {
  const toast = useToast();
  const [range, setRange] = useState('today');
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const loadSchedule = useCallback(
    async (signal) => {
      setLoading(true);
      setError('');
      try {
        const res = await plannerService.getSchedule({ range }, signal);
        const list = Array.isArray(res) ? res : res?.sessions || res?.items || [];
        setSessions(list);
      } catch (err) {
        const msg = extractErrorMessage(err, 'Unable to load your schedule.');
        if (msg) setError(msg);
      } finally {
        setLoading(false);
      }
    },
    [range]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadSchedule(controller.signal);
    return () => controller.abort();
  }, [loadSchedule]);

  async function handleToggleComplete(session) {
    const id = session.id || session.task_id;
    const nextCompleted = !(session.completed || session.status === 'completed');
    setBusyId(id);
    try {
      await plannerService.completePlannedTask(id, nextCompleted);
      setSessions((prev) =>
        prev.map((item) =>
          (item.id || item.task_id) === id
            ? { ...item, completed: nextCompleted, status: nextCompleted ? 'completed' : 'pending' }
            : item
        )
      );
      toast.success(nextCompleted ? 'Session completed.' : 'Session reopened.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update session.'));
    } finally {
      setBusyId(null);
    }
  }

  async function handleReschedule(taskId, payload) {
    try {
      await plannerService.rescheduleTask(taskId, payload);
      toast.success('Session rescheduled.');
      await loadSchedule();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not reschedule session.'));
    }
  }

  return (
    <DashboardLayout>
      <div className="page-header">
        <div>
          <span className="eyebrow">Daily &amp; Weekly Execution</span>
          <h1 className="page-header__title">My Schedule</h1>
          <p className="page-header__subtitle">
            Complete approved study sessions, check durations, and adjust times when conflicts arise.
          </p>
        </div>
        <div className="page-header__actions">
          <Link to="/planner">
            <Button variant="secondary" size="sm" icon={<Sparkles size={14} />}>
              Open AI Planner
            </Button>
          </Link>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 'var(--space-2)',
          marginBottom: 'var(--space-5)',
        }}
      >
        {[
          { key: 'today', label: 'Today' },
          { key: 'week', label: 'This Week' },
          { key: 'upcoming', label: 'All Upcoming' },
        ].map((tab) => (
          <Button
            key={tab.key}
            variant={range === tab.key ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setRange(tab.key)}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {error && (
        <div className="error-banner" style={{ marginBottom: 'var(--space-5)' }} role="alert">
          <span>{error}</span>
          <Button variant="secondary" size="sm" icon={<RefreshCw size={14} />} onClick={() => loadSchedule()}>
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <Loader label="Loading schedule..." />
      ) : (
        <DailySchedule
          sessions={sessions}
          onToggleComplete={handleToggleComplete}
          onReschedule={handleReschedule}
          busyId={busyId}
        />
      )}
    </DashboardLayout>
  );
}

export default SchedulePage;
