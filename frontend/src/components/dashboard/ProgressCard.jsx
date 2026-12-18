import React from 'react';
import { clampPercentage } from '../../utils/formatters';

export function ProgressCard({
  activeGoals = 0,
  completedGoals = 0,
  pendingTasks = 0,
  overallProgress = 0,
}) {
  const pct = clampPercentage(overallProgress);

  const metrics = [
    { label: 'Active Goals', value: activeGoals, note: 'Currently in progress' },
    { label: 'Completed Goals', value: completedGoals, note: 'Verified finished' },
    { label: 'Pending Tasks', value: pendingTasks, note: 'Across open milestones' },
    { label: 'Overall Progress', value: `${pct}%`, note: 'Weighted completion', isProgress: true },
  ];

  return (
    <section
      aria-label="Key learning metrics"
      className="grid-4"
      style={{
        marginBottom: 'var(--space-7)',
        padding: 'var(--space-4) 0',
        borderBottom: '1px solid var(--border-hairline)',
      }}
    >
      {metrics.map((m) => (
        <div
          key={m.label}
          style={{
            paddingRight: 'var(--space-4)',
            borderRight: '1px solid var(--border-hairline)',
          }}
        >
          <div
            style={{
              fontSize: 'var(--text-xs)',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: 'var(--text-muted)',
              fontWeight: 600,
            }}
          >
            {m.label}
          </div>
          <div
            className="tabular-nums"
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 'var(--text-2xl)',
              fontWeight: 500,
              marginTop: 'var(--space-1)',
              color: 'var(--color-forest)',
            }}
          >
            {m.value}
          </div>
          {m.isProgress ? (
            <div className="progress-track" style={{ marginTop: 8 }}>
              <div className="progress-fill" style={{ width: `${pct}%` }} />
            </div>
          ) : (
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: 4 }}>
              {m.note}
            </div>
          )}
        </div>
      ))}
    </section>
  );
}

export default ProgressCard;
