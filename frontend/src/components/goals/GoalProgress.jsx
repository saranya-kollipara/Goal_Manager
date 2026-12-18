import React from 'react';
import { clampPercentage } from '../../utils/formatters';

export function GoalProgress({
  percentage = 0,
  completedMilestones = 0,
  totalMilestones = 0,
  completedTasks = 0,
  totalTasks = 0,
}) {
  const pct = clampPercentage(percentage);

  return (
    <div
      className="surface-paper"
      style={{
        padding: 'var(--space-5)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-3)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <span className="eyebrow">Completion Ledger</span>
          <div
            className="tabular-nums"
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 'var(--text-2xl)',
              color: 'var(--color-forest)',
              marginTop: 2,
            }}
          >
            {pct}% Complete
          </div>
        </div>
        <div style={{ textAlign: 'right', fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
          <div>
            Milestones:{' '}
            <strong className="tabular-nums">
              {completedMilestones}/{totalMilestones}
            </strong>
          </div>
          <div>
            Tasks:{' '}
            <strong className="tabular-nums">
              {completedTasks}/{totalTasks}
            </strong>
          </div>
        </div>
      </div>

      <div className="progress-track" style={{ height: 9 }}>
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default GoalProgress;
