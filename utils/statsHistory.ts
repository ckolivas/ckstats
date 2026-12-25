import type { PoolStats } from '../lib/entities/PoolStats';
import type { UserStats } from '../lib/entities/UserStats';
import type { WorkerStats } from '../lib/entities/WorkerStats';

// The only fields the charts use.
const poolFields = [
  'users',
  'workers',
  'hashrate1m',
  'hashrate5m',
  'hashrate15m',
  'hashrate1hr',
  'hashrate6hr',
  'hashrate1d',
  'hashrate7d',
  'SPS1m',
  'SPS5m',
  'SPS15m',
  'SPS1h',
] as const;

const workerFields = [
  'hashrate1m',
  'hashrate5m',
  'hashrate1hr',
  'hashrate1d',
  'hashrate7d',
] as const;

const userFields = [...workerFields, 'workerCount'] as const;

type HistoryPoint<K extends string> = { timestamp: number } & Record<K, number>;

export type PoolStatsHistoryPoint = HistoryPoint<(typeof poolFields)[number]>;
export type WorkerStatsHistoryPoint = HistoryPoint<
  (typeof workerFields)[number]
>;
export type UserStatsHistoryPoint = HistoryPoint<(typeof userFields)[number]>;

/**
 * Trims stats rows to a timestamp and the given fields, as plain numbers.
 */
function toHistory<K extends string>(
  stats: ({ timestamp: Date } & Record<K, unknown>)[],
  fields: readonly K[]
): HistoryPoint<K>[] {
  return stats.map((stat) => {
    const point: Record<string, number> = {
      timestamp: new Date(stat.timestamp).getTime(),
    };
    for (const field of fields) {
      point[field] = Number(stat[field] ?? 0);
    }
    return point as HistoryPoint<K>;
  });
}

export const toPoolStatsHistory = (
  stats: PoolStats[]
): PoolStatsHistoryPoint[] => toHistory(stats, poolFields);

export const toUserStatsHistory = (
  stats: UserStats[]
): UserStatsHistoryPoint[] => toHistory(stats, userFields);

export const toWorkerStatsHistory = (
  stats: WorkerStats[]
): WorkerStatsHistoryPoint[] => toHistory(stats, workerFields);

const DAY_MS = 24 * 60 * 60 * 1000;
const DAY_AGO_TOLERANCE_MS = 60 * 60 * 1000;

/**
 * Returns the range of times that count as 24 hours before the latest stats.
 */
export function dayAgoWindow(latest: Date): { from: Date; to: Date } {
  const target = latest.getTime() - DAY_MS;
  return {
    from: new Date(target - DAY_AGO_TOLERANCE_MS),
    to: new Date(target + DAY_AGO_TOLERANCE_MS),
  };
}

/**
 * Finds the stats row closest to 24 hours before the latest one.
 * @param {T[]} rows - Stats rows in any order
 * @param {Date} latest - Timestamp of the latest stats row
 * @returns {T | null} The closest row, or null if none is within an hour of that time
 */
export function findStatsDayAgo<T extends { timestamp: Date }>(
  rows: T[],
  latest: Date
): T | null {
  const target = latest.getTime() - DAY_MS;
  const distance = (row: T) => Math.abs(row.timestamp.getTime() - target);

  return rows.reduce<T | null>(
    (best, row) =>
      distance(row) <= DAY_AGO_TOLERANCE_MS &&
      (!best || distance(row) < distance(best))
        ? row
        : best,
    null
  );
}
