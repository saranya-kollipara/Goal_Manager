import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RefreshCw, Sparkles } from 'lucide-react';
import { plannerService } from '../services/plannerService';
import { goalService } from '../services/goalService';
import { extractErrorMessage } from '../services/api';
import DashboardLayout from '../components/layout/DashboardLayout';
import ScheduleApproval from '../components/planner/ScheduleApproval';
import StudyPlan from '../components/planner/StudyPlan';
import DailySchedule from '../components/planner/DailySchedule';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Loader from '../components/common/Loader';
import { useToast } from '../components/common/Toast';

export function StudyPlanner() {
  const [searchParams] = useSearchParams();
  const toast = useToast();

  const [goals, setGoals] = useState([]);
  const [plans, setPlans] = useState([]);
  const [proposals, setProposals] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [roadmap, setRoadmap] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedGoalId, setSelectedGoalId] = useState(searchParams.get('goalId') || '');
  const [weeklyHours, setWeeklyHours] = useState('8');
  const [horizon, setHorizon] = useState('weekly');
  const [notes, setNotes] = useState('');
  const [generating, setGenerating] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [activeView, setActiveView] = useState('plans');

  const loadPlannerData = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const [goalsRes, plansRes, proposalsRes, scheduleRes, roadmapRes] = await Promise.allSettled([
        goalService.getGoals({}, signal),
        plannerService.getPlans(signal),
        plannerService.getPendingProposals(signal),
        plannerService.getSchedule({ range: 'week' }, signal),
        plannerService.getRoadmap({}, signal),
      ]);

      if (goalsRes.status === 'fulfilled') {
        const list = Array.isArray(goalsRes.value)
          ? goalsRes.value
          : goalsRes.value?.items || goalsRes.value?.goals || [];
        setGoals(list);
      }
      if (plansRes.status === 'fulfilled') {
        const list = Array.isArray(plansRes.value) ? plansRes.value : plansRes.value?.plans || plansRes.value?.items || [];
        setPlans(list);
      }
      if (proposalsRes.status === 'fulfilled') {
        const list = Array.isArray(proposalsRes.value)
          ? proposalsRes.value
          : proposalsRes.value?.proposals || proposalsRes.value?.items || [];
        setProposals(list);
      }
      if (scheduleRes.status === 'fulfilled') {
        const list = Array.isArray(scheduleRes.value)
          ? scheduleRes.value
          : scheduleRes.value?.sessions || scheduleRes.value?.items || [];
        setSchedule(list);
      }
      if (roadmapRes.status === 'fulfilled') {
        const list = Array.isArray(roadmapRes.value)
          ? roadmapRes.value
          : roadmapRes.value?.months || roadmapRes.value?.items || [];
        setRoadmap(list);
      }

      const firstRejected = [goalsRes, plansRes, proposalsRes, scheduleRes].find(
        (r) => r.status === 'rejected'
      );
      if (firstRejected && goalsRes.status === 'rejected' && plansRes.status === 'rejected') {
        const msg = extractErrorMessage(firstRejected.reason, 'Unable to load planner data.');
        if (msg) setError(msg);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadPlannerData(controller.signal);
    return () => controller.abort();
  }, [loadPlannerData]);

  async function handleGeneratePlan(e) {
    e.preventDefault();
    setGenerating(true);
    try {
      await plannerService.generatePlan({
        goal_id: selectedGoalId || undefined,
        weekly_hours: Number(weeklyHours) || 8,
        horizon,
        preferences_note: notes.trim() || undefined,
      });
      toast.success('AI study plan proposal generated for your review.');
      await loadPlannerData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to generate AI study plan.'));
    } finally {
      setGenerating(false);
    }
  }

  async function handleApproveProposal(proposalId) {
    setBusyId(proposalId);
    try {
      await plannerService.approveProposal(proposalId);
      toast.success('Schedule approved and added to your active calendar.');
      await loadPlannerData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not approve proposal.'));
    } finally {
      setBusyId(null);
    }
  }

  async function handleRejectProposal(proposalId, reason) {
    setBusyId(proposalId);
    try {
      await plannerService.rejectProposal(proposalId, reason);
      toast.warning('Proposed schedule rejected.');
      await loadPlannerData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not reject proposal.'));
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleComplete(session) {
    const id = session.id || session.task_id;
    const nextCompleted = !(session.completed || session.status === 'completed');
    setBusyId(id);
    try {
      await plannerService.completePlannedTask(id, nextCompleted);
      await loadPlannerData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update session.'));
    } finally {
      setBusyId(null);
    }
  }

  async function handleReschedule(taskId, payload) {
    try {
      await plannerService.rescheduleTask(taskId, payload);
      toast.success('Study session rescheduled.');
      await loadPlannerData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not reschedule session.'));
    }
  }

  return (
    <DashboardLayout>
      <div className="page-header">
        <div>
          <span className="eyebrow">Adaptive Scheduling</span>
          <h1 className="page-header__title">AI Study Planner</h1>
          <p className="page-header__subtitle">
            Generate milestone-backed daily, weekly, and monthly roadmaps, inspect conflict warnings, and approve changes before they enter your schedule.
          </p>
        </div>
      </div>

      {error && (
        <div className="error-banner" style={{ marginBottom: 'var(--space-5)' }} role="alert">
          <span>{error}</span>
          <Button variant="secondary" size="sm" icon={<RefreshCw size={14} />} onClick={() => loadPlannerData()}>
            Retry
          </Button>
        </div>
      )}

      <section
        aria-label="Generate AI study plan"
        className="surface-paper"
        style={{ padding: 'var(--space-5)', marginBottom: 'var(--space-6)' }}
      >
        <form onSubmit={handleGeneratePlan} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-4)' }}>
            <Input
              label="Target goal"
              as="select"
              value={selectedGoalId}
              onChange={(e) => setSelectedGoalId(e.target.value)}
            >
              <option value="">All active goals (balanced)</option>
              {goals.map((g) => (
                <option key={g.id || g.goal_id} value={g.id || g.goal_id}>
                  {g.title}
                </option>
              ))}
            </Input>

            <Input
              label="Weekly study budget (hours)"
              type="number"
              min={1}
              max={70}
              value={weeklyHours}
              onChange={(e) => setWeeklyHours(e.target.value)}
            />

            <Input
              label="Planning horizon"
              as="select"
              value={horizon}
              onChange={(e) => setHorizon(e.target.value)}
            >
              <option value="daily">Daily Focus</option>
              <option value="weekly">Weekly Cadence</option>
              <option value="monthly">Monthly Roadmap</option>
            </Input>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', alignItems: 'flex-end' }}>
            <div style={{ flex: '1 1 300px' }}>
              <Input
                label="Scheduling constraints or preferences (optional)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Keep Wednesday afternoons light; prioritize quiz prep before Friday."
              />
            </div>
            <Button type="submit" variant="primary" loading={generating} icon={<Sparkles size={15} />}>
              Generate AI Study Plan
            </Button>
          </div>
        </form>
      </section>

      {loading ? (
        <Loader label="Synchronizing your study planner..." />
      ) : (
        <>
          <ScheduleApproval
            proposals={proposals}
            onApprove={handleApproveProposal}
            onReject={handleRejectProposal}
            busyId={busyId}
          />

          <div
            style={{
              display: 'flex',
              gap: 'var(--space-2)',
              marginBottom: 'var(--space-5)',
              borderBottom: '1px solid var(--border-hairline)',
              paddingBottom: 'var(--space-3)',
            }}
          >
            <Button
              variant={activeView === 'plans' ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => setActiveView('plans')}
            >
              Plans &amp; Roadmap
            </Button>
            <Button
              variant={activeView === 'schedule' ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => setActiveView('schedule')}
            >
              Active Weekly Schedule ({schedule.length})
            </Button>
          </div>

          {activeView === 'plans' ? (
            <StudyPlan plans={plans} roadmap={roadmap} />
          ) : (
            <DailySchedule
              sessions={schedule}
              onToggleComplete={handleToggleComplete}
              onReschedule={handleReschedule}
              busyId={busyId}
            />
          )}
        </>
      )}
    </DashboardLayout>
  );
}

export default StudyPlanner;
