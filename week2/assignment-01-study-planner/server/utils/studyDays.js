const DAY_MS = 24 * 60 * 60 * 1000;
export const MAX_PLAN_DAYS = 30;

function utcDay(value) {
  const date = new Date(value);
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

// Counts both today and the deadline day.
export function countStudyDays(deadline, today = new Date()) {
  return (utcDay(deadline) - utcDay(today)) / DAY_MS + 1;
}

export function dayRangeError(days) {
  if (days < 1) return "Study goal deadline has already passed";
  if (days > MAX_PLAN_DAYS) return `AI plans support up to ${MAX_PLAN_DAYS} days`;
  return null;
}
