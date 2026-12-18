import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { goalService } from '../services/goalService';
import { extractErrorMessage } from '../services/api';
import DashboardLayout from '../components/layout/DashboardLayout';
import GoalForm from '../components/goals/GoalForm';
import { useToast } from '../components/common/Toast';

export function CreateGoal() {
  const navigate = useNavigate();
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleCreate(payload) {
    setSubmitting(true);
    setError('');
    try {
      const created = await goalService.createGoal(payload);
      const id = created?.id || created?.goal_id;
      toast.success('Learning goal created.');
      navigate(id ? `/goals/${id}` : '/goals');
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to create learning goal.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <DashboardLayout>
      <div style={{ maxWidth: 760, margin: '0 auto' }}>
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

        <div className="page-header">
          <div>
            <span className="eyebrow">New Objective</span>
            <h1 className="page-header__title">Create a Learning Goal</h1>
            <p className="page-header__subtitle">
              Define your scope, priority tier, and target deadline. You can also let the AI planner draft initial milestones.
            </p>
          </div>
        </div>

        {error && (
          <div className="error-banner" style={{ marginBottom: 'var(--space-5)' }} role="alert">
            <span>{error}</span>
          </div>
        )}

        <div className="surface-paper" style={{ padding: 'var(--space-6)' }}>
          <GoalForm
            submitLabel="Create Learning Goal"
            loading={submitting}
            onSubmit={handleCreate}
            onCancel={() => navigate('/goals')}
          />
        </div>
      </div>
    </DashboardLayout>
  );
}

export default CreateGoal;
