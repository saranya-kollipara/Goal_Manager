import React, { useCallback, useEffect, useState } from 'react';
import { Award, Flame, RefreshCw, Star, Target } from 'lucide-react';
import { notificationService } from '../services/notificationService';
import { extractErrorMessage } from '../services/api';
import { formatDate } from '../utils/dateUtils';
import { clampPercentage } from '../utils/formatters';
import DashboardLayout from '../components/layout/DashboardLayout';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';

export function AchievementsPage() {
  const [summary, setSummary] = useState(null);
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAchievements = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const [achRes, chRes] = await Promise.allSettled([
        notificationService.getAchievements(signal),
        notificationService.getWeeklyChallenges(signal),
      ]);

      if (achRes.status === 'fulfilled') setSummary(achRes.value || {});
      if (chRes.status === 'fulfilled') {
        const list = Array.isArray(chRes.value)
          ? chRes.value
          : chRes.value?.challenges || chRes.value?.items || [];
        setChallenges(list);
      }

      if (achRes.status === 'rejected' && chRes.status === 'rejected') {
        const msg = extractErrorMessage(achRes.reason, 'Unable to load achievement records.');
        if (msg) setError(msg);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadAchievements(controller.signal);
    return () => controller.abort();
  }, [loadAchievements]);

  const badges = summary?.badges || summary?.achievements || [];

  return (
    <DashboardLayout>
      <div className="page-header">
        <div>
          <span className="eyebrow">Milestones &amp; Recognition</span>
          <h1 className="page-header__title">Achievement Center</h1>
          <p className="page-header__subtitle">
            Verified points, study streaks, earned badges, and weekly academic challenges recorded from your real activity.
          </p>
        </div>
      </div>

      {error && (
        <div className="error-banner" style={{ marginBottom: 'var(--space-5)' }} role="alert">
          <span>{error}</span>
          <Button variant="secondary" size="sm" icon={<RefreshCw size={14} />} onClick={() => loadAchievements()}>
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <Loader label="Loading verified achievements..." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
          <section
            className="grid-4"
            style={{
              paddingBottom: 'var(--space-5)',
              borderBottom: '1px solid var(--border-hairline)',
            }}
          >
            <div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Total Points
              </div>
              <div className="tabular-nums" style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-2xl)', color: 'var(--color-forest)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Star size={20} color="#B86F52" /> {summary?.total_points ?? 0}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Current Streak
              </div>
              <div className="tabular-nums" style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-2xl)', color: 'var(--color-terracotta)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Flame size={20} /> {summary?.current_streak ?? 0} days
              </div>
            </div>
            <div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Badges Earned
              </div>
              <div className="tabular-nums" style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-2xl)' }}>
                {badges.length}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Milestones Reached
              </div>
              <div className="tabular-nums" style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-2xl)' }}>
                {summary?.milestones_completed ?? 0}
              </div>
            </div>
          </section>

          <section>
            <h2 className="section-heading" style={{ marginBottom: 'var(--space-4)' }}>
              Weekly Challenges
            </h2>
            {challenges.length === 0 ? (
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-muted)' }}>
                No active weekly challenges assigned right now.
              </p>
            ) : (
              <div className="grid-2">
                {challenges.map((ch, idx) => {
                  const pct = clampPercentage(
                    ch.progress ??
                      (ch.current_value && ch.target_value
                        ? (ch.current_value / ch.target_value) * 100
                        : 0)
                  );
                  return (
                    <article key={ch.id || idx} className="surface-paper" style={{ padding: 'var(--space-5)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                        <span className="badge badge--olive">
                          <Target size={11} /> Weekly Challenge
                        </span>
                        {ch.reward_points && (
                          <span className="badge badge--terracotta">+{ch.reward_points} pts</span>
                        )}
                      </div>
                      <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-lg)', marginTop: 8 }}>
                        {ch.title}
                      </h3>
                      {ch.description && (
                        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: 4 }}>
                          {ch.description}
                        </p>
                      )}
                      <div style={{ marginTop: 12 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)', marginBottom: 4 }}>
                          <span>
                            {ch.current_value ?? 0} / {ch.target_value ?? 0}
                          </span>
                          <strong className="tabular-nums">{pct}%</strong>
                        </div>
                        <div className="progress-track">
                          <div className="progress-fill" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          <section>
            <h2 className="section-heading" style={{ marginBottom: 'var(--space-4)' }}>
              Earned Badges
            </h2>
            {badges.length === 0 ? (
              <div className="state-panel">
                <div className="state-panel__icon">
                  <Award size={20} />
                </div>
                <h3 className="state-panel__title">No badges unlocked yet</h3>
                <p className="state-panel__body">
                  Complete goals, finish diagnostic assessments, and keep up your daily study cadence to earn your first badge.
                </p>
              </div>
            ) : (
              <div className="grid-3">
                {badges.map((badge, idx) => (
                  <article key={badge.id || idx} className="surface-paper" style={{ padding: 'var(--space-5)' }}>
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: 'var(--color-terracotta-soft)',
                        color: 'var(--color-terracotta)',
                        display: 'grid',
                        placeItems: 'center',
                        marginBottom: 10,
                      }}
                    >
                      <Award size={20} />
                    </div>
                    <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-lg)' }}>
                      {badge.title || badge.name}
                    </h3>
                    {badge.description && (
                      <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', marginTop: 4 }}>
                        {badge.description}
                      </p>
                    )}
                    <div style={{ marginTop: 10, fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                      {badge.earned_at ? `Earned ${formatDate(badge.earned_at)}` : 'Verified Achievement'}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}

export default AchievementsPage;
