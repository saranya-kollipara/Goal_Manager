import React, { useState } from 'react';
import { Clock, PlusCircle, RefreshCw, TrendingUp } from 'lucide-react';
import { useProgress } from '../hooks/useProgress';
import { useGoals } from '../hooks/useGoals';
import { progressService } from '../services/progressService';
import { extractErrorMessage } from '../services/api';
import { clampPercentage, formatHoursFromMinutes } from '../utils/formatters';
import DashboardLayout from '../components/layout/DashboardLayout';
import WeeklyChart from '../components/dashboard/WeeklyChart';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Loader from '../components/common/Loader';
import { useToast } from '../components/common/Toast';

export function ProgressPage() {
  const toast = useToast();
  const { overview, weeklyActivity, loading, error, refetch } = useProgress();
  const { goals } = useGoals();

  const [goalId, setGoalId] = useState('');
  const [minutes, setMinutes] = useState('45');
  const [notes, setNotes] = useState('');
  const [logging, setLogging] = useState(false);

  async function handleLogSession(e) {
    e.preventDefault();
    const mins = Number(minutes);
    if (!Number.isFinite(mins) || mins < 1) {
      toast.warning('Enter a valid duration in minutes.');
      return;
    }

    setLogging(true);
    try {
      await progressService.logStudySession({
        goal_id: goalId || undefined,
        duration_minutes: mins,
        notes: notes.trim() || undefined,
      });
      toast.success('Study session logged.');
      setNotes('');
      await refetch();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to log study session.'));
    } finally {
      setLogging(false);
    }
  }

  const goalBreakdown = overview?.goals || goals || [];

  return (
    <DashboardLayout>
      <div className="page-header">
        <div>
          <span className="eyebrow">Continuity &amp; Effort</span>
          <h1 className="page-header__title">Progress Tracker</h1>
          <p className="page-header__subtitle">
            Monitor cumulative goal completion, record focused study sessions, and track daily consistency.
          </p>
        </div>
      </div>

      {error && (
        <div className="error-banner" style={{ marginBottom: 'var(--space-5)' }} role="alert">
          <span>{error}</span>
          <Button variant="secondary" size="sm" icon={<RefreshCw size={14} />} onClick={refetch}>
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <Loader label="Loading progress metrics..." />
      ) : (
        <div className="editorial-split">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
            <section
              className="grid-3"
              style={{
                paddingBottom: 'var(--space-5)',
                borderBottom: '1px solid var(--border-hairline)',
              }}
            >
              <div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Total Study Time
                </div>
                <div className="tabular-nums" style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-2xl)', color: 'var(--color-forest)' }}>
                  {formatHoursFromMinutes(overview?.total_study_minutes ?? 0)}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Active Streak
                </div>
                <div className="tabular-nums" style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-2xl)', color: 'var(--color-terracotta)' }}>
                  {overview?.streak_days ?? 0} days
                </div>
              </div>
              <div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Tasks Completed
                </div>
                <div className="tabular-nums" style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-2xl)' }}>
                  {overview?.completed_tasks ?? 0}
                </div>
              </div>
            </section>

            <WeeklyChart data={weeklyActivity} />

            <section>
              <h2 className="section-heading" style={{ marginBottom: 'var(--space-4)' }}>
                Goal-by-Goal Progress
              </h2>
              {goalBreakdown.length === 0 ? (
                <div className="state-panel">
                  <div className="state-panel__icon">
                    <TrendingUp size={20} />
                  </div>
                  <h3 className="state-panel__title">No goals tracked yet</h3>
                  <p className="state-panel__body">
                    Create a learning goal to track milestone completion percentages here.
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                  {goalBreakdown.map((g, idx) => {
                    const pct = clampPercentage(g.progress ?? g.completion_percentage ?? 0);
                    return (
                      <div key={g.id || idx} className="surface-paper" style={{ padding: 'var(--space-4)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                          <strong style={{ fontSize: 'var(--text-sm)' }}>{g.title}</strong>
                          <span className="tabular-nums" style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>
                            {pct}%
                          </span>
                        </div>
                        <div className="progress-track">
                          <div className="progress-fill" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          <aside className="surface-paper" style={{ padding: 'var(--space-5)' }}>
            <h2 className="section-heading" style={{ fontSize: 'var(--text-lg)', marginBottom: 4 }}>
              Log Study Session
            </h2>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginBottom: 'var(--space-4)' }}>
              Record unscheduled reading, practice, or lab work directly to your ledger.
            </p>

            <form onSubmit={handleLogSession} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <Input
                label="Associated goal (optional)"
                as="select"
                value={goalId}
                onChange={(e) => setGoalId(e.target.value)}
              >
                <option value="">General study</option>
                {goals.map((g) => (
                  <option key={g.id || g.goal_id} value={g.id || g.goal_id}>
                    {g.title}
                  </option>
                ))}
              </Input>

              <Input
                label="Duration (minutes)"
                type="number"
                min={1}
                max={720}
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
                required
                icon={<Clock size={15} />}
              />

              <Input
                label="Session notes"
                as="textarea"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="What concepts or exercises did you cover?"
              />

              <Button type="submit" variant="primary" loading={logging} icon={<PlusCircle size={15} />}>
                Record Session
              </Button>
            </form>
          </aside>
        </div>
      )}
    </DashboardLayout>
  );
}

export default ProgressPage;
