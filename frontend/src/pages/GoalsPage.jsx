import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, RefreshCw, Search, Target } from 'lucide-react';
import { useGoals } from '../hooks/useGoals';
import { extractErrorMessage } from '../services/api';
import DashboardLayout from '../components/layout/DashboardLayout';
import GoalCard from '../components/goals/GoalCard';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Loader from '../components/common/Loader';
import ConfirmDialog from '../components/common/ConfirmDialog';
import { useToast } from '../components/common/Toast';

export function GoalsPage() {
  const { goals, loading, error, refetch, removeGoal } = useGoals();
  const toast = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('deadline_asc');

  const [goalToDelete, setGoalToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const categories = useMemo(() => {
    const set = new Set();
    goals.forEach((g) => {
      if (g.category) set.add(g.category);
    });
    return Array.from(set).sort();
  }, [goals]);

  const filteredGoals = useMemo(() => {
    const q = search.trim().toLowerCase();
    const priorityWeight = { critical: 4, high: 3, medium: 2, low: 1 };

    return goals
      .filter((g) => {
        if (q) {
          const matchTitle = (g.title || '').toLowerCase().includes(q);
          const matchDesc = (g.description || '').toLowerCase().includes(q);
          if (!matchTitle && !matchDesc) return false;
        }
        if (statusFilter !== 'all' && (g.status || '').toLowerCase() !== statusFilter) {
          return false;
        }
        if (priorityFilter !== 'all' && (g.priority || '').toLowerCase() !== priorityFilter) {
          return false;
        }
        if (categoryFilter !== 'all' && g.category !== categoryFilter) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'deadline_asc') {
          const da = new Date(a.deadline || a.target_date || '9999-12-31').getTime();
          const db = new Date(b.deadline || b.target_date || '9999-12-31').getTime();
          return da - db;
        }
        if (sortBy === 'priority_desc') {
          return (
            (priorityWeight[(b.priority || '').toLowerCase()] || 0) -
            (priorityWeight[(a.priority || '').toLowerCase()] || 0)
          );
        }
        if (sortBy === 'progress_desc') {
          return (b.progress ?? 0) - (a.progress ?? 0);
        }
        const ca = new Date(a.created_at || 0).getTime();
        const cb = new Date(b.created_at || 0).getTime();
        return cb - ca;
      });
  }, [goals, search, statusFilter, priorityFilter, categoryFilter, sortBy]);

  async function handleConfirmDelete() {
    if (!goalToDelete) return;
    const id = goalToDelete.id || goalToDelete.goal_id;
    setDeleting(true);
    try {
      await removeGoal(id);
      toast.success(`Deleted goal "${goalToDelete.title}".`);
      setGoalToDelete(null);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to delete goal.'));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <DashboardLayout>
      <div className="page-header">
        <div>
          <span className="eyebrow">Curriculum Ledger</span>
          <h1 className="page-header__title">My Learning Goals</h1>
          <p className="page-header__subtitle">
            Organize academic objectives by priority tier, track milestone completion, and inspect target deadlines.
          </p>
        </div>
        <div className="page-header__actions">
          <Link to="/goals/new">
            <Button variant="primary" icon={<Plus size={16} />}>
              Create Goal
            </Button>
          </Link>
        </div>
      </div>

      <section
        aria-label="Filter and sort goals"
        className="surface-paper"
        style={{
          padding: 'var(--space-4)',
          marginBottom: 'var(--space-6)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
          gap: 'var(--space-3)',
          alignItems: 'end',
        }}
      >
        <Input
          label="Search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search title or topic..."
          icon={<Search size={15} />}
        />

        <Input
          label="Status"
          as="select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="paused">Paused</option>
        </Input>

        <Input
          label="Priority"
          as="select"
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
        >
          <option value="all">All Priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </Input>

        <Input
          label="Category"
          as="select"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </Input>

        <Input
          label="Sort by"
          as="select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="deadline_asc">Nearest Deadline</option>
          <option value="priority_desc">Highest Priority</option>
          <option value="progress_desc">Most Progress</option>
          <option value="newest">Recently Created</option>
        </Input>
      </section>

      {error && (
        <div className="error-banner" style={{ marginBottom: 'var(--space-5)' }} role="alert">
          <span>{error}</span>
          <Button variant="secondary" size="sm" icon={<RefreshCw size={14} />} onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <Loader label="Loading your learning goals..." />
      ) : filteredGoals.length === 0 ? (
        <div className="state-panel">
          <div className="state-panel__icon">
            <Target size={20} />
          </div>
          <h2 className="state-panel__title">
            {goals.length === 0 ? 'No learning goals created yet' : 'No goals match your active filters'}
          </h2>
          <p className="state-panel__body">
            {goals.length === 0
              ? 'Create your first learning goal to decompose milestones and generate an adaptive study plan.'
              : 'Adjust your search query or status filters to view other goals.'}
          </p>
          {goals.length === 0 ? (
            <Link to="/goals/new">
              <Button variant="primary">Create First Goal</Button>
            </Link>
          ) : (
            <Button
              variant="secondary"
              onClick={() => {
                setSearch('');
                setStatusFilter('all');
                setPriorityFilter('all');
                setCategoryFilter('all');
              }}
            >
              Reset Filters
            </Button>
          )}
        </div>
      ) : (
        <section aria-label="Goals list">
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: 'var(--space-3)' }}>
            Showing {filteredGoals.length} of {goals.length} goals
          </div>
          <div>
            {filteredGoals.map((goal) => (
              <GoalCard
                key={goal.id || goal.goal_id}
                goal={goal}
                onDeleteClick={(item) => setGoalToDelete(item)}
              />
            ))}
          </div>
        </section>
      )}

      <ConfirmDialog
        isOpen={Boolean(goalToDelete)}
        onClose={() => setGoalToDelete(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Delete Learning Goal"
        message={`Permanently delete "${goalToDelete?.title || ''}" and its associated milestones and tasks? This cannot be undone.`}
        confirmLabel="Delete Goal"
      />
    </DashboardLayout>
  );
}

export default GoalsPage;
