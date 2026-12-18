import React from 'react';
import { Calendar, Clock, Layers } from 'lucide-react';
import { formatDate } from '../../utils/dateUtils';
import { formatDuration } from '../../utils/formatters';

export function StudyPlan({ plans = [], roadmap = [] }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <section aria-labelledby="active-plans-heading">
        <div className="section-heading-row">
          <h2 id="active-plans-heading" className="section-heading">
            Structured Study Plans &amp; Milestones
          </h2>
        </div>

        {plans.length === 0 ? (
          <div className="state-panel">
            <div className="state-panel__icon">
              <Layers size={20} />
            </div>
            <h3 className="state-panel__title">No active AI study plans yet</h3>
            <p className="state-panel__body">
              Select a goal in the generator panel to build a milestone-aligned weekly and monthly study roadmap.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {plans.map((plan) => {
              const id = plan.id || plan.plan_id;
              const milestones = plan.milestones || [];
              return (
                <article key={id} className="surface-paper" style={{ padding: 'var(--space-5)' }}>
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      gap: 'var(--space-3)',
                      paddingBottom: 'var(--space-3)',
                      borderBottom: '1px solid var(--border-hairline)',
                    }}
                  >
                    <div>
                      <span className="eyebrow">{plan.goal_title || 'Learning Plan'}</span>
                      <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-xl)', marginTop: 2 }}>
                        {plan.title || 'Adaptive Study Roadmap'}
                      </h3>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                      {plan.weekly_hours && (
                        <span className="badge badge--forest">{plan.weekly_hours} hrs/week</span>
                      )}
                      {plan.target_date && (
                        <span className="badge badge--neutral">
                          <Calendar size={11} /> {formatDate(plan.target_date)}
                        </span>
                      )}
                    </div>
                  </div>

                  {plan.summary && (
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 'var(--space-3)' }}>
                      {plan.summary}
                    </p>
                  )}

                  {milestones.length > 0 && (
                    <div style={{ marginTop: 'var(--space-4)', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                      {milestones.map((ms, idx) => (
                        <div
                          key={ms.id || idx}
                          style={{
                            padding: 'var(--space-3) var(--space-4)',
                            backgroundColor: 'var(--bg-elevated)',
                            border: '1px solid var(--border-hairline)',
                            borderRadius: 'var(--radius-sm)',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                            <strong style={{ fontSize: 'var(--text-sm)' }}>
                              {idx + 1}. {ms.title}
                            </strong>
                            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                              {ms.due_date ? `Target: ${formatDate(ms.due_date)}` : ''}
                            </span>
                          </div>

                          {Array.isArray(ms.tasks) && ms.tasks.length > 0 && (
                            <ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                              {ms.tasks.map((t, tIdx) => (
                                <li key={t.id || tIdx} style={{ marginBottom: 4 }}>
                                  <span>{t.title}</span>
                                  {(t.duration_minutes || t.estimated_minutes) && (
                                    <span style={{ marginLeft: 8, color: 'var(--text-muted)' }}>
                                      ({formatDuration(t.duration_minutes || t.estimated_minutes)})
                                    </span>
                                  )}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {roadmap.length > 0 && (
        <section className="section-block" aria-labelledby="monthly-roadmap-heading">
          <h2 id="monthly-roadmap-heading" className="section-heading" style={{ marginBottom: 'var(--space-4)' }}>
            Monthly Roadmap
          </h2>
          <div className="grid-3">
            {roadmap.map((month, idx) => (
              <div key={month.month || idx} className="surface-paper" style={{ padding: 'var(--space-4)' }}>
                <span className="eyebrow">{month.month || `Month ${idx + 1}`}</span>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-lg)', marginTop: 4 }}>
                  {month.focus || month.title}
                </h3>
                {month.total_minutes && (
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 6, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Clock size={12} /> {formatDuration(month.total_minutes)} planned
                  </div>
                )}
                {Array.isArray(month.milestones) && month.milestones.length > 0 && (
                  <ul style={{ margin: '10px 0 0', paddingLeft: 16, fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                    {month.milestones.map((m, mIdx) => (
                      <li key={mIdx}>{typeof m === 'string' ? m : m.title}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default StudyPlan;
