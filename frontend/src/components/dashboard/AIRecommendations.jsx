import React from 'react';
import { Link } from 'react-router-dom';
import { Award, Compass, ExternalLink, Sparkles } from 'lucide-react';
import { isSafeHttpUrl } from '../../utils/validators';

export function AIRecommendations({ recommendations = [], achievements = [] }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <section className="section-block" style={{ paddingBottom: 0 }}>
        <div className="section-heading-row">
          <h2 className="section-heading" style={{ fontSize: 'var(--text-lg)' }}>
            AI Recommendations
          </h2>
          <Link to="/recommendations" style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>
            Explore all
          </Link>
        </div>

        {recommendations.length === 0 ? (
          <div className="surface-inset" style={{ padding: 'var(--space-4)', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
            <Compass size={16} style={{ marginBottom: 6, color: 'var(--color-forest)' }} />
            No personalized recommendations yet. Add a goal or complete a diagnostic assessment to generate tailored next steps.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {recommendations.slice(0, 3).map((rec, idx) => (
              <article
                key={rec.id || idx}
                className="surface-paper"
                style={{ padding: 'var(--space-4)' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <span className="badge badge--olive">
                    <Sparkles size={11} /> {rec.type || rec.category || 'Next Action'}
                  </span>
                </div>
                <h3
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: 'var(--text-base)',
                    marginTop: 'var(--space-2)',
                  }}
                >
                  {rec.title}
                </h3>
                {rec.reason && (
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: 4 }}>
                    {rec.reason}
                  </p>
                )}
                {isSafeHttpUrl(rec.url) && (
                  <a
                    href={rec.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      marginTop: 8,
                      fontSize: 'var(--text-xs)',
                      fontWeight: 600,
                    }}
                  >
                    Open resource <ExternalLink size={12} />
                  </a>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="section-block" style={{ paddingBottom: 0 }}>
        <div className="section-heading-row">
          <h2 className="section-heading" style={{ fontSize: 'var(--text-lg)' }}>
            Recent Achievements
          </h2>
          <Link to="/achievements" style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>
            All badges
          </Link>
        </div>

        {achievements.length === 0 ? (
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
            Complete milestones and maintain your study streak to unlock verified badges.
          </p>
        ) : (
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {achievements.slice(0, 3).map((ach, idx) => (
              <li
                key={ach.id || idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--space-3)',
                  padding: 'var(--space-2) 0',
                  borderBottom: '1px solid var(--border-hairline)',
                }}
              >
                <span
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 'var(--radius-xs)',
                    backgroundColor: 'var(--color-terracotta-soft)',
                    color: 'var(--color-terracotta)',
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Award size={15} />
                </span>
                <div>
                  <div style={{ fontSize: 'var(--text-sm)', fontWeight: 500 }}>{ach.title}</div>
                  {ach.points !== undefined && (
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                      +{ach.points} pts
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default AIRecommendations;
