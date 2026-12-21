export const MAX_ITEMS = 20;
export const MAX_REASONS = 5;
export const STALE_AFTER_MS = 24 * 60 * 60 * 1000;
export const REFRESH_COOLDOWN_MS = 3000;

export function truncate(text, maxLength = 90) {
  if (typeof text !== 'string') return '';
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, maxLength - 1).trimEnd()}…`;
}

export function formatAge(asOf, nowMs = Date.now()) {
  if (!asOf) return 'Live';
  const time = new Date(asOf).getTime();
  if (Number.isNaN(time)) return 'Live';
  const diffSec = Math.max(0, Math.floor((nowMs - time) / 1000));
  if (diffSec < 5) return 'Live';
  if (diffSec < 60) return `Updated ${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `Updated ${diffMin}m ago`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `Updated ${diffHour}h ago`;
  return `Updated ${Math.floor(diffHour / 24)}d ago`;
}

export function isStale(asOf, nowMs = Date.now()) {
  if (!asOf) return false;
  const time = new Date(asOf).getTime();
  if (Number.isNaN(time)) return false;
  return nowMs - time > STALE_AFTER_MS;
}

// Returns the oldest timestamp that is older than the staleness limit, or null.
export function oldestStaleAsOf(asOfList, nowMs = Date.now()) {
  const stale = asOfList
    .map((asOf) => ({ asOf, time: new Date(asOf).getTime() }))
    .filter(({ asOf, time }) => Number.isFinite(time) && isStale(asOf, nowMs))
    .sort((a, b) => a.time - b.time);
  return stale.length > 0 ? stale[0].asOf : null;
}

export function formatDateTime(asOf) {
  if (!asOf) return 'unknown time';
  const date = new Date(asOf);
  if (Number.isNaN(date.getTime())) return String(asOf);
  return `${date.toISOString().slice(0, 16).replace('T', ' ')} UTC`;
}

export function scoreToLevel(score) {
  const value = Number(score) || 0;
  if (value >= 70) return 'high';
  if (value >= 40) return 'medium';
  return 'low';
}

export function levelToLozenge(level) {
  const normalized = (level || '').toLowerCase();
  if (normalized === 'high' || normalized === 'critical') return 'removed';
  if (normalized === 'medium') return 'moved';
  if (normalized === 'low') return 'success';
  return 'default';
}

export function levelLabel(level) {
  const normalized = (level || '').toLowerCase();
  if (normalized === 'critical') return 'Critical risk';
  if (normalized === 'high') return 'High risk';
  if (normalized === 'medium') return 'Medium risk';
  if (normalized === 'low') return 'Low risk';
  return 'Unknown risk';
}
