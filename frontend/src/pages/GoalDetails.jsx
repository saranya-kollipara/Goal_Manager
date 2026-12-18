import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Edit3, RefreshCw, Sparkles, Trash2 } from 'lucide-react';
import { goalService } from '../services/goalService';
import { extractErrorMessage } from '../services/api';
import { formatDate, formatDeadlineRelative } from '../utils/dateUtils';
import {
  formatGoalStatus,
  formatPriority,
  getPriorityBadgeVariant,
  getStatusBadgeVariant,
} from '../utils/formatters';
import DashboardLayout from '../components/layout/DashboardLayout';
import GoalProgress from '../components/goals/GoalProgress';
import MilestoneList from '../components/goals/MilestoneList';
import GoalForm from '../components/goals/GoalForm';
import Loader from '../components/common/Loader';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { useToast } from '../components/common/Toast';

export function GoalDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [goal, setGoal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const fetchGoal = useCallback(
    async (signal) => {
      setLoading(true);
      setError('');
      try {
        const result = await goalService.getGoalById(id, signal);
        setGoal(result);
      } catch (err) {
        const msg = extractErrorMessage(err, 'Unable to load goal details.');
        if (msg) setError(msg);
      } finally {
        setLoading(false);
      }
    },
    [id]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchGoal(controller.signal);
    return () => controller.abort();
  }, [fetchGoal]);

  async function handleEditGoal(payload) {
    setBusy(true);
    try {
      const updated = await goalService.updateGoal(id, payload);
      setGoal((prev) => ({ ...prev, ...updated }));
      setEditOpen(false);
      toast.success('Goal updated.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update goal.'));
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteGoal() {
    setBusy(true);
    try {
      await goalService.deleteGoal(id);
      toast.success('Goal deleted.');
      navigate('/goals', { replace: true });
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete goal.'));
      setBusy(false);
    }
  }

  async function handleAddMilestone(payload) {
    setBusy(true);
    try {
      await goalService.addMilestone(id, payload);
      await fetchGoal();
      toast.success('Milestone added.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to add milestone.'));
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteMilestone(milestoneId) {
    setBusy(true);
    try {
      await goalService.deleteMilestone(milestoneId);
      await fetchGoal();
      toast.success('Milestone removed.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to remove milestone.'));
    } finally {
      setBusy(false);
    }
  }

  async function handleAddTask(milestoneId, payload) {
    setBusy(true);
    try {
      await goalService.addTask(milestoneId, payload);
      await fetchGoal();
      toast.success('Study task added.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to add task.'));
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleTask(task) {
    const taskId = task.id || task.task_id;
    const nextCompleted = !(task.completed || task.status === 'completed');
    try {
      await goalService.toggleTask(taskId, nextCompleted);
      await fetchGoal();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not update task status.'));
    }
  }

  async function handleDeleteTask(taskId) {
    try {
      await goalService.deleteTask(taskId);
      await fetchGoal();
      toast.success('Task deleted.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not delete task.'));
    }
  }

  const milestones = goal?.milestones || [];
  const allTasks = milestones.flatMap((m) => m.tasks || []);
  const completedTasks = allTasks.filter((t) => t.completed || t.status === 'completed').length;
  const completedMilestones = milestones.filter(
    (m) =>
      m.completed ||
      m.status === 'completed' ||
      ((m.tasks || []).length > 0 && (m.tasks || []).every((t) => t.completed || t.status === 'completed'))
  ).length;

  return (
    <DashboardLayout>
      <Link
        to="/goals"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          fontSize: 'var(--text-xs)',
          color: 'var(--text-muted)',
          marginBottom: 'var(--space-4)',
        }}
      >
        <ArrowLeft size={14} /> Back to My Goals
      </Link>

      {error && (
        <div className="error-banner" style={{ marginBottom: 'var(--space-5)' }} role="alert">
          <span>{error}</span>
          <Button variant="secondary" size="sm" icon={<RefreshCw size={14} />} onClick={() => fetchGoal()}>
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <Loader label="Loading goal dossier..." />
      ) : goal ? (
        <>
          <div className="page-header">
            <div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                {goal.category && <span className="badge badge--neutral">{goal.category}</span>}
                <span className={`badge badge--${getPriorityBadgeVariant(goal.priority)}`}>
                  {formatPriority(goal.priority)}
                </span>
                <span className={`badge badge--${getStatusBadgeVariant(goal.status)}`}>
                  {formatGoalStatus(goal.status)}
                </span>
              </div>
              <h1 className="page-header__title">{goal.title}</h1>
              {goal.description && <p className="page-header__subtitle">{goal.description}</p>}
              <div
                style={{
                  marginTop: 'var(--space-3)',
                  fontSize: 'var(--text-xs)',
                  color: 'var(--text-muted)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 'var(--space-4)',
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Calendar size={13} />
                  Target: {formatDate(goal.deadline || goal.target_date)} (
                  {formatDeadlineRelative(goal.deadline || goal.target_date)})
                </span>
              </div>
            </div>

            <div className="page-header__actions">
              <Link to={`/planner?goalId=${id}`}>
                <Button variant="secondary" size="sm" icon={<Sparkles size={14} />}>
                  Plan Study Schedule
                </Button>
              </Link>
              <Button
                variant="secondary"
                size="sm"
                icon={<Edit3 size={14} />}
                onClick={() => setEditOpen(true)}
              >
                Edit
              </Button>
              <Button
                variant="ghost"
                size="sm"
                icon={<Trash2 size={14} color="var(--status-danger)" />}
                onClick={() => setDeleteOpen(true)}
              >
                Delete
              </Button>
            </div>
          </div>

          <div style={{ marginBottom: 'var(--space-6)' }}>
            <GoalProgress
              percentage={goal.progress ?? goal.completion_percentage ?? 0}
              completedMilestones={completedMilestones}
              totalMilestones={milestones.length}
              completedTasks={completedTasks}
              totalTasks={allTasks.length}
            />
          </div>

          <MilestoneList
            milestones={milestones}
            onAddMilestone={handleAddMilestone}
            onDeleteMilestone={handleDeleteMilestone}
            onAddTask={handleAddTask}
            onToggleTask={handleToggleTask}
            onDeleteTask={handleDeleteTask}
            busy={busy}
          />

          <Modal
            isOpen={editOpen}
            onClose={() => setEditOpen(false)}
            title="Edit Learning Goal"
            subtitle="Update scope, priority tier, or deadline."
          >
            <GoalForm
              initialValues={goal}
              isEdit
              submitLabel="Save Changes"
              loading={busy}
              onSubmit={handleEditGoal}
              onCancel={() => setEditOpen(false)}
            />
          </Modal>

          <ConfirmDialog
            isOpen={deleteOpen}
            onClose={() => setDeleteOpen(false)}
            onConfirm={handleDeleteGoal}
            loading={busy}
            title="Delete Learning Goal"
            message={`Are you sure you want to permanently delete "${goal.title}"? All milestones and tasks under it will be removed.`}
            confirmLabel="Delete Goal"
          />
        </>
      ) : null}
    </DashboardLayout>
  );
}

export default GoalDetails;
