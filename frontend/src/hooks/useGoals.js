import { useCallback, useEffect, useState } from 'react';
import { goalService } from '../services/goalService';
import { extractErrorMessage } from '../services/api';

export function useGoals(initialParams = {}) {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [params, setParams] = useState(initialParams);

  const fetchGoals = useCallback(
    async (overrideParams) => {
      const controller = new AbortController();
      setLoading(true);
      setError('');
      try {
        const result = await goalService.getGoals(overrideParams || params, controller.signal);
        const list = Array.isArray(result) ? result : result?.items || result?.goals || [];
        setGoals(list);
      } catch (err) {
        const msg = extractErrorMessage(err, 'Failed to load learning goals.');
        if (msg) setError(msg);
      } finally {
        setLoading(false);
      }
      return () => controller.abort();
    },
    [params]
  );

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const result = await goalService.getGoals(params, controller.signal);
        if (!active) return;
        const list = Array.isArray(result) ? result : result?.items || result?.goals || [];
        setGoals(list);
      } catch (err) {
        if (!active) return;
        const msg = extractErrorMessage(err, 'Failed to load learning goals.');
        if (msg) setError(msg);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
      controller.abort();
    };
  }, [params]);

  const removeGoal = useCallback(async (goalId) => {
    await goalService.deleteGoal(goalId);
    setGoals((prev) => prev.filter((g) => (g.id || g.goal_id) !== goalId));
  }, []);

  return {
    goals,
    setGoals,
    loading,
    error,
    params,
    setParams,
    refetch: fetchGoals,
    removeGoal,
  };
}
