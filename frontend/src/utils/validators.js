/**
 * Client-side form validation helpers.
 */

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

export function validatePassword(password) {
  const val = String(password || '');
  if (val.length < 8) return 'Password must be at least 8 characters long.';
  if (!/[A-Za-z]/.test(val) || !/\d/.test(val)) {
    return 'Password should include at least one letter and one number.';
  }
  return '';
}

export function validateRequired(value, label = 'This field') {
  if (value === null || value === undefined || String(value).trim() === '') {
    return `${label} is required.`;
  }
  return '';
}

export function validateFutureOrTodayDate(value, label = 'Target date') {
  if (!value) return `${label} is required.`;
  const selected = new Date(value);
  if (Number.isNaN(selected.getTime())) return `${label} is invalid.`;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (selected < today) return `${label} cannot be in the past.`;
  return '';
}

export function isSafeHttpUrl(url) {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
