import React, { useCallback, useEffect, useState } from 'react';
import { Download, RefreshCw } from 'lucide-react';
import { progressService } from '../services/progressService';
import { extractErrorMessage } from '../services/api';
import { formatHoursFromMinutes } from '../utils/formatters';
import DashboardLayout from '../components/layout/DashboardLayout';
import ProgressChart from '../components/analytics/ProgressChart';
import StudyTimeChart from '../components/analytics/StudyTimeChart';
import PerformanceChart from '../components/analytics/PerformanceChart';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Loader from '../components/common/Loader';
import { useToast } from '../components/common/Toast';

export function AnalyticsPage() {
  const toast = useToast();
  const [period, setPeriod] = useState('30d');
  const [overview, setOverview] = useState(null);
  const [studyTime, setStudyTime] = useState([]);
  const [topicPerformance, setTopicPerformance] = useState([]);
  const [plannedVsActual, setPlannedVsActual] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');

  const loadAnalytics = useCallback(
    async (signal) => {
      setLoading(true);
      setError('');
      try {
        const params = { period };
        const [ovRes, timeRes, topicRes, pvaRes] = await Promise.allSettled([
          progressService.getAnalyticsOverview(params, signal),
          progressService.getStudyTimeAnalytics(params, signal),
          progressService.getTopicPerformance(params, signal),
          progressService.getPlannedVsActual(params, signal),
        ]);

        if (ovRes.status === 'fulfilled') setOverview(ovRes.value || {});
        if (timeRes.status === 'fulfilled') {
          setStudyTime(Array.isArray(timeRes.value) ? timeRes.value : timeRes.value?.series || []);
        }
        if (topicRes.status === 'fulfilled') {
          setTopicPerformance(Array.isArray(topicRes.value) ? topicRes.value : topicRes.value?.topics || []);
        }
        if (pvaRes.status === 'fulfilled') {
          setPlannedVsActual(Array.isArray(pvaRes.value) ? pvaRes.value : pvaRes.value?.series || []);
        }

        if (ovRes.status === 'rejected' && timeRes.status === 'rejected') {
          const msg = extractErrorMessage(ovRes.reason, 'Unable to load analytics data.');
          if (msg) setError(msg);
        }
      } finally {
        setLoading(false);
      }
    },
    [period]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadAnalytics(controller.signal);
    return () => controller.abort();
  }, [loadAnalytics]);

  async function handleExportPdf() {
    setExporting(true);
    try {
      const blob = await progressService.exportAnalyticsPdf({ period });
      const url = window.URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `goalcentric-analytics-${period}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Analytics PDF report downloaded.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Unable to export analytics PDF.'));
    } finally {
      setExporting(false);
    }
  }

  return (
    <DashboardLayout>
      <div className="page-header">
        <div>
          <span className="eyebrow">Empirical Performance</span>
          <h1 className="page-header__title">Performance Analytics</h1>
          <p className="page-header__subtitle">
            Inspect goal completion velocity, topic-wise assessment mastery, planned versus actual pace, and export PDF summaries.
          </p>
        </div>

        <div className="page-header__actions">
          <div style={{ width: 150 }}>
            <Input
              aria-label="Analytics period"
              as="select"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </Input>
          </div>
          <Button
            variant="primary"
            size="md"
            loading={exporting}
            icon={<Download size={15} />}
            onClick={handleExportPdf}
          >
            Export PDF
          </Button>
        </div>
      </div>

      {error && (
        <div className="error-banner" style={{ marginBottom: 'var(--space-5)' }} role="alert">
          <span>{error}</span>
          <Button variant="secondary" size="sm" icon={<RefreshCw size={14} />} onClick={() => loadAnalytics()}>
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <Loader label="Compiling analytics visualizations..." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          <section
            className="grid-4"
            style={{
              paddingBottom: 'var(--space-5)',
              borderBottom: '1px solid var(--border-hairline)',
            }}
          >
            <div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Goal Completion Rate
              </div>
              <div className="tabular-nums" style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-2xl)', color: 'var(--color-forest)' }}>
                {overview?.goal_completion_rate ?? 0}%
              </div>
            </div>
            <div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Logged Study Time
              </div>
              <div className="tabular-nums" style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-2xl)' }}>
                {formatHoursFromMinutes(overview?.total_study_minutes ?? 0)}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Avg Assessment Score
              </div>
              <div className="tabular-nums" style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-2xl)', color: 'var(--color-terracotta)' }}>
                {overview?.average_assessment_score ?? 0}%
              </div>
            </div>
            <div>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Learning Consistency
              </div>
              <div className="tabular-nums" style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-2xl)' }}>
                {overview?.consistency_score ?? 0}%
              </div>
            </div>
          </section>

          <div className="grid-2">
            <ProgressChart data={plannedVsActual} />
            <StudyTimeChart data={studyTime} />
          </div>

          <PerformanceChart data={topicPerformance} />
        </div>
      )}
    </DashboardLayout>
  );
}

export default AnalyticsPage;
