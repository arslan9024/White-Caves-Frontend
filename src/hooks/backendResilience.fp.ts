/**
 * Pure functional helpers for backend health polling resilience:
 * - Exponential backoff with ±20% jitter (2s -> 4s -> 8s -> 16s -> 30s max)
 * - Outage/recovery alert deduplication
 * - Dubai (Asia/Dubai) timestamp formatting
 */

export type ResilienceStatus = 'checking' | 'online' | 'degraded' | 'offline';

export function computeBackoffDelayMs(
  attempt: number,
  baseMs = 2_000,
  maxMs = 30_000,
  jitterRatio = 0.2,
  randomFn: () => number = Math.random
): number {
  const safeAttempt = Math.max(0, Math.floor(attempt));
  const raw = Math.min(baseMs * Math.pow(2, safeAttempt), maxMs);
  const jitter = raw * jitterRatio * (randomFn() * 2 - 1);
  return Math.max(250, Math.round(raw + jitter));
}

export function shouldEmitAlert(
  prevStatus: ResilienceStatus,
  nextStatus: ResilienceStatus
): 'none' | 'outage' | 'recovery' {
  const wasDown = prevStatus === 'offline' || prevStatus === 'degraded';
  const isDown = nextStatus === 'offline' || nextStatus === 'degraded';

  if (!wasDown && isDown) return 'outage';
  if (wasDown && nextStatus === 'online') return 'recovery';
  return 'none';
}

export function formatDubaiTimestamp(date: Date | null): string {
  if (!date) return 'Never';
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Dubai',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return date.toLocaleTimeString();
  }
}
