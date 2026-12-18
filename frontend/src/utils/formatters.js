/**
 * Display formatting helpers for GoalCentric UI.
 */

export function formatDuration(minutes) {
  const total = Number(minutes);
  if (!Number.isFinite(total) || total <= 0) return '0m';
  const hrs = Math.floor(total / 60);
  const mins = Math.round(total % 60);
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export function formatHoursFromMinutes(minutes) {
  const total = Number(minutes);
  if (!Number.isFinite(total) || total <= 0) return '0.0 hrs';
  return `${(total / 60).toFixed(1)} hrs`;
}

export function clampPercentage(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.min(100, Math.round(num)));
}

export function formatPriority(priority) {
  const map = {
    high: 'High Priority',
    medium: 'Medium Priority',
    low: 'Low Priority',
    critical: 'Critical',
  };
  const key = String(priority || 'medium').toLowerCase();
  return map[key] || capitalize(key);
}

export function getPriorityBadgeVariant(priority) {
  const key = String(priority || '').toLowerCase();
  if (key === 'high' || key === 'critical') return 'terracotta';
  if (key === 'medium') return 'olive';
  return 'neutral';
}

export function formatGoalStatus(status) {
  const map = {
    active: 'Active',
    in_progress: 'In Progress',
    completed: 'Completed',
    paused: 'Paused',
    archived: 'Archived',
    not_started: 'Not Started',
  };
  const key = String(status || 'active').toLowerCase();
  return map[key] || capitalize(key.replace(/_/g, ' '));
}

export function getStatusBadgeVariant(status) {
  const key = String(status || '').toLowerCase();
  if (key === 'completed') return 'forest';
  if (key === 'active' || key === 'in_progress') return 'olive';
  if (key === 'paused') return 'terracotta';
  return 'neutral';
}

export function capitalize(str) {
  if (!str) return '';
  const text = String(str);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatSecondsClock(seconds) {
  const safe = Math.max(0, Math.floor(Number(seconds) || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
