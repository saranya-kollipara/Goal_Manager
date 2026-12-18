import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Trash2 } from 'lucide-react';
import { formatDeadlineRelative } from '../../utils/dateUtils';
import {
  clampPercentage,
  formatGoalStatus,
  formatPriority,
  getPriorityBadgeVariant,
  getStatusBadgeVariant,
} from '../../utils/formatters';
import Button from '../common/Button';

export function GoalCard({ goal, onDeleteClick }) {
  const id = goal.id || goal.goal_id;
  const pct = clampPercentage(goal.progress ?? goal.completion_percentage ?? 0);
  const priorityVariant = getPriorityBadgeVariant(goal.priority);
  const statusVariant = getStatusBadgeVariant(goal.status);

  return (
    <article
      style={{
        padding: 'var(--space-5) 0',
        borderTop: '1px solid var(--border-hairline)',
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1.5fr) minmax(180px, 0.9fr) auto',
        gap: 'var(--space-5)',
        alignItems: 'center',
      }}
      className="goal-row-responsive"
    >
      <div style={{ minWidth: 0 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
          {goal.category && <span className="badge badge--neutral">{goal.category}</span>}
          <span className={`badge badge--${priorityVariant}`}>{formatPriority(goal.priority)}</span>
          <span className={`badge badge--${statusVariant}`}>{formatGoalStatus(goal.status)}</span>
        </div>

        <Link
          to={`/goals/${id}`}
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: 'var(--text-xl)',
            fontWeight: 500,
            color: 'var(--text-primary)',
            display: 'inline-block',
          }}
        >
          {goal.title}
        </Link>

        {goal.description && (
          <p
            style={{
              fontSize: 'var(--text-sm)',
              color: 'var(--text-secondary)',
              marginTop: 4,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {goal.description}
          </p>
        )}

        <div
          style={{
            marginTop: 8,
            display: 'flex',
            flexWrap: 'wrap',
            gap: 'var(--space-4)',
            fontSize: 'var(--text-xs)',
            color: 'var(--text-muted)',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Calendar size={13} />
            {formatDeadlineRelative(goal.deadline || goal.target_date)}
          </span>
          {goal.milestone_count !== undefined && <span>{goal.milestone_count} milestones</span>}
        </div>
      </div>

      <div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 'var(--text-xs)',
            marginBottom: 6,
            color: 'var(--text-secondary)',
          }}
        >
          <span>Progress</span>
          <strong className="tabular-nums">{pct}%</strong>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
        <Link to={`/goals/${id}`}>
          <Button variant="secondary" size="sm" icon={<ArrowRight size={14} />}>
            Open
          </Button>
        </Link>
        {onDeleteClick && (
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Delete ${goal.title}`}
            onClick={() => onDeleteClick(goal)}
            icon={<Trash2 size={15} color="var(--status-danger)" />}
          />
        )}
      </div>
    </article>
  );
}

export default GoalCard;
