/**
 * @file apiDedupeRegistry.fp.ts
 * @description In-flight request deduplication & priority queue throttling.
 */

import type { RequestPriority } from './apiTypes.types';

const inFlightMap = new Map<string, Promise<unknown>>();
let activeForegroundCount = 0;
const MAX_FOREGROUND_BEFORE_THROTTLE = 4;
const lowPriorityQueue: Array<() => void> = [];

function drainLowPriorityQueue(): void {
  while (activeForegroundCount <= MAX_FOREGROUND_BEFORE_THROTTLE && lowPriorityQueue.length > 0) {
    const next = lowPriorityQueue.shift();
    if (next) next();
  }
}

export function getOrCreateInFlight<T>(key: string, factory: () => Promise<T>): Promise<T> {
  const existing = inFlightMap.get(key);
  if (existing) {
    return existing as Promise<T>;
  }

  const promise = factory().finally(() => {
    inFlightMap.delete(key);
  });

  inFlightMap.set(key, promise);
  return promise;
}

export async function enqueuePriorityRequest<T>(
  priority: RequestPriority,
  fn: () => Promise<T>
): Promise<T> {
  if (priority === 'low' && activeForegroundCount > MAX_FOREGROUND_BEFORE_THROTTLE) {
    await new Promise<void>(resolve => {
      lowPriorityQueue.push(resolve);
    });
  }

  if (priority !== 'low') {
    activeForegroundCount += 1;
  }

  try {
    return await fn();
  } finally {
    if (priority !== 'low') {
      activeForegroundCount = Math.max(0, activeForegroundCount - 1);
      drainLowPriorityQueue();
    }
  }
}

export function getInFlightCount(): number {
  return inFlightMap.size;
}
