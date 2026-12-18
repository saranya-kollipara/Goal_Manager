import { useCallback, useEffect, useState } from 'react';
import { progressService } from '../services/progressService';
import { extractErrorMessage } from '../services/api';

export function useProgress(initialParams = {}) {
  const [overview, setOverview] = useState(null);
  const [weeklyActivity, setWeeklyActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const serializedParams = JSON.stringify(initialParams);

  const fetchProgress = useCallback(async () => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    try {
      const parsed = JSON.parse(serializedParams);
      const [ov, weekly] = await Promise.all([
        progressService.getProgressOverview(parsed, controller.signal),
        progressService.getWeeklyActivity(controller.signal),
      ]);
      setOverview(ov || null);
      const weeklyList = Array.isArray(weekly) ? weekly : weekly?.days || weekly?.items || [];
      setWeeklyActivity(weeklyList);
    } catch (err) {
      const msg = extractErrorMessage(err, 'Unable to load progress metrics.');
      if (msg) setError(msg);
    } finally {
      setLoading(false);
    }
  }, [serializedParams]);

  useEffect(() => {
    fetchProgress();
  }, [fetchProgress]);

  return {
    overview,
    weeklyActivity,
    loading,
    error,
    refetch: fetchProgress,
  };
}
