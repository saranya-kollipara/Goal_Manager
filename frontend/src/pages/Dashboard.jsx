import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { goalService } from '../services/goalService';
import { plannerService } from '../services/plannerService';
import { extractErrorMessage } from '../services/api';
import DashboardLayout from '../components/layout/DashboardLayout';
import WelcomeCard from '../components/dashboard/WelcomeCard';
import ProgressCard from '../components/dashboard/ProgressCard';
import GoalSummary from '../components/dashboard/GoalSummary';
import TodayTasks from '../components/dashboard/TodayTasks';
import WeeklyChart from '../components/dashboard/WeeklyChart';
import AIRecommendations from '../components/dashboard/AIRecommendations';
import Loader from '../components/common/Loader';
import Button from '../components/common/Button';
import { useToast } from '../components/common/Toast';

export function Dashboard() {
  const { user, profile } = useAuth();
  const toast = useToast();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [togglingId, setTogglingId] = useState(null);

  const loadDashboard = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const summary = await goalService.getDashboardSummary(signal);
      setData(summary || {});
    } catch (err) {
      const msg = extractErrorMessage(err, 'Unable to load dashboard metrics from the server.');
      if (msg) setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadDashboard(controller.signal);
    return () => controller.abort();
  }, [loadDashboard]);

  async function handleToggleTodayTask(task) {
    const id = task.id || task.task_id;
    const nextCompleted = !(task.completed || task.status === 'completed');
    setTogglingId(id);
    try {
      await plannerService.completePlannedTask(id, nextCompleted);
      setData((prev) => {
        if (!prev) return prev;
        const list = prev.today_schedule || prev.today_tasks || [];
        const updated = list.map((item) =>
          (item.id || item.task_id) === id
            ? { ...item, completed: nextCompleted, status: nextCompleted ? 'completed' : 'pending' }
            : item
        );
        return {
          ...prev,
          today_schedule: updated,
          today_tasks: updated,
        };
      });
      toast.success(nextCompleted ? 'Study task marked complete.' : 'Study task reopened.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not update study task.'));
    } finally {
      setTogglingId(null);
    }
  }

  const displayName =
    profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0];

  const stats = data?.stats || data || {};
  const activeGoals = data?.active_goals_list || data?.goals || [];
  const todayTasks = data?.today_schedule || data?.today_tasks || [];
  const upcomingDeadlines = data?.upcoming_deadlines || [];
  const weeklyActivity = data?.weekly_activity || data?.weekly_progress || [];
  const recommendations = data?.recommendations || data?.ai_recommendations || [];
  const achievements = data?.recent_achievements || [];

  return (
    <DashboardLayout>
      <WelcomeCard
        userName={displayName}
        streakDays={stats.learning_streak ?? stats.streak_days ?? 0}
        weeklyMinutes={stats.weekly_study_minutes ?? stats.study_time_minutes ?? 0}
        nextActionLabel={data?.next_action?.label}
        nextActionTo={data?.next_action?.route || '/planner'}
      />

      {error && (
        <div className="error-banner" style={{ marginBottom: 'var(--space-6)' }} role="alert">
          <div>
            <strong>Dashboard sync error:</strong> {error}
          </div>
          <Button
            variant="secondary"
            size="sm"
            icon={<RefreshCw size={14} />}
            onClick={() => loadDashboard()}
          >
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <Loader label="Loading your academic progress..." />
      ) : (
        <>
          <ProgressCard
            activeGoals={stats.active_goals_count ?? activeGoals.length ?? 0}
            completedGoals={stats.completed_goals_count ?? 0}
            pendingTasks={stats.pending_tasks_count ?? 0}
            overallProgress={stats.overall_progress ?? 0}
          />

          <div className="editorial-split">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
              <GoalSummary goals={activeGoals} />
              <WeeklyChart data={weeklyActivity} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
              <TodayTasks
                tasks={todayTasks}
                deadlines={upcomingDeadlines}
                onToggleTask={handleToggleTodayTask}
                togglingId={togglingId}
              />
              <AIRecommendations
                recommendations={recommendations}
                achievements={achievements}
              />
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}

export default Dashboard;
