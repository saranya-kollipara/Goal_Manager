import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, Compass, ExternalLink, RefreshCw, X } from 'lucide-react';
import { progressService } from '../services/progressService';
import { extractErrorMessage } from '../services/api';
import { isSafeHttpUrl } from '../utils/validators';
import DashboardLayout from '../components/layout/DashboardLayout';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';
import { useToast } from '../components/common/Toast';

const RESOURCE_CATEGORIES = [
  { id: 'all', label: 'All Resources' },
  { id: 'course', label: 'Courses' },
  { id: 'video', label: 'Videos' },
  { id: 'documentation', label: 'Official Docs' },
  { id: 'exercise', label: 'Coding Exercises' },
  { id: 'revision', label: 'Revision Topics' },
  { id: 'next_action', label: 'Next Actions' },
];

export function RecommendationsPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRecommendations = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const res = await progressService.getRecommendations({}, signal);
      const list = Array.isArray(res) ? res : res?.recommendations || res?.items || [];
      setItems(list);
    } catch (err) {
      const msg = extractErrorMessage(err, 'Unable to load recommendations.');
      if (msg) setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadRecommendations(controller.signal);
    return () => controller.abort();
  }, [loadRecommendations]);

  async function handleDismiss(id) {
    try {
      await progressService.dismissRecommendation(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      toast.success('Recommendation dismissed.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not dismiss recommendation.'));
    }
  }

  const filtered = useMemo(() => {
    if (category === 'all') return items;
    return items.filter((item) => (item.category || item.type || '').toLowerCase() === category);
  }, [items, category]);

  return (
    <DashboardLayout>
      <div className="page-header">
        <div>
          <span className="eyebrow">Curated Study Material</span>
          <h1 className="page-header__title">Personalized Recommendations</h1>
          <p className="page-header__subtitle">
            Targeted courses, documentation, coding exercises, and revision topics matched to your goals and assessment results.
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 'var(--space-6)' }}>
        {RESOURCE_CATEGORIES.map((cat) => (
          <Button
            key={cat.id}
            variant={category === cat.id ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setCategory(cat.id)}
          >
            {cat.label}
          </Button>
        ))}
      </div>

      {error && (
        <div className="error-banner" style={{ marginBottom: 'var(--space-5)' }} role="alert">
          <span>{error}</span>
          <Button variant="secondary" size="sm" icon={<RefreshCw size={14} />} onClick={() => loadRecommendations()}>
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <Loader label="Curating tailored recommendations..." />
      ) : filtered.length === 0 ? (
        <div className="state-panel">
          <div className="state-panel__icon">
            <Compass size={20} />
          </div>
          <h2 className="state-panel__title">No recommendations in this category</h2>
          <p className="state-panel__body">
            Complete study goals or diagnostic quizzes so the backend can surface verified materials for your weak areas.
          </p>
        </div>
      ) : (
        <div className="grid-2">
          {filtered.map((rec, idx) => (
            <article key={rec.id || idx} className="surface-paper" style={{ padding: 'var(--space-5)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span className="badge badge--olive">
                  <BookOpen size={11} /> {rec.category || rec.type || 'Resource'}
                </span>
                {rec.id && (
                  <button
                    type="button"
                    onClick={() => handleDismiss(rec.id)}
                    aria-label={`Dismiss ${rec.title}`}
                    style={{
                      background: 'transparent',
                      border: 0,
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      padding: 4,
                    }}
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-lg)', marginTop: 10 }}>
                {rec.title}
              </h2>
              {(rec.description || rec.reason) && (
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 6 }}>
                  {rec.description || rec.reason}
                </p>
              )}

              <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                {rec.goal_title && (
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                    Goal: {rec.goal_title}
                  </span>
                )}
                {isSafeHttpUrl(rec.url) && (
                  <a
                    href={rec.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      fontSize: 'var(--text-xs)',
                      fontWeight: 600,
                    }}
                  >
                    Open Verified Link <ExternalLink size={12} />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

export default RecommendationsPage;
