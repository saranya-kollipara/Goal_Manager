import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Target } from 'lucide-react';
import { formatDeadlineRelative } from '../../utils/dateUtils';
import {
  clampPercentage,
  formatPriority,
  getPriorityBadgeVariant,
} from '../../utils/formatters';
import Button from '../common/Button';

export function GoalSummary({ goals = [] }) {
  return (
    <section aria-labelledby="dashboard-goals-heading">
      <div className="section-heading-row">
        <div>
          <h2 id="dashboard-goals-heading" className="section-heading">
            Priority Learning Goals
          </h2>
        </div>
        <Link
          to="/goals"
          style={{
            fontSize: 'var(--text-xs)',
            fontWeight: 600,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
          }}
        >
          View all goals <ArrowUpRight size={14} />
        </Link>
      </div>

      {goals.length === 0 ? (
        <div className="state-panel">
          <div className="state-panel__icon">
            <Target size={20} />
          </div>
          <h3 className="state-panel__title">No active learning goals yet</h3>
          <p className="state-panel__body">
            Define your first academic objective with milestones and a target deadline so GoalCentric can structure your weekly plan.
          </p>
          <Link to="/goals/new">
            <Button variant="primary" size="sm">
              Create Your First Goal
            </Button>
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {goals.slice(0, 4).map((goal) => {
            const id = goal.id || goal.goal_id;
            const pct = clampPercentage(goal.progress ?? goal.completion_percentage ?? 0);
            const priorityVariant = getPriorityBadgeVariant(goal.priority);

            return (
              <article
                key={id}
                style={{
                  padding: 'var(--space-4) 0',
                  borderTop: '1px solid var(--border-hairline)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-2)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: 'var(--space-3)',
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <Link
                      to={`/goals/${id}`}
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontSize: 'var(--text-lg)',
                        fontWeight: 500,
                        color: 'var(--text-primary)',
                      }}
                    >
                      {goal.title}
                    </Link>
                    <div
                      style={{
                        marginTop: 4,
                        fontSize: 'var(--text-xs)',
                        color: 'var(--text-muted)',
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 'var(--space-3)',
                      }}
                    >
                      {goal.category && <span>{goal.category}</span>}
                      <span>{formatDeadlineRelative(goal.deadline || goal.target_date)}</span>
                    </div>
                  </div>
                  <span className={`badge badge--${priorityVariant}`}>
                    {formatPriority(goal.priority)}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                  <div className="progress-track" style={{ flex: 1 }}>
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <span
                    className="tabular-nums"
                    style={{ fontSize: 'var(--text-xs)', fontWeight: 600, minWidth: 36, textAlign: 'right' }}
                  >
                    {pct}%
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default GoalSummary;
