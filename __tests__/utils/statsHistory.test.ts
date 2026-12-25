import type { PoolStats } from '../../lib/entities/PoolStats';
import type { UserStats } from '../../lib/entities/UserStats';
import type { WorkerStats } from '../../lib/entities/WorkerStats';
import {
  findStatsDayAgo,
  toPoolStatsHistory,
  toUserStatsHistory,
  toWorkerStatsHistory,
} from '../../utils/statsHistory';

describe('toPoolStatsHistory', () => {
  it('keeps only the chart fields, as JSON-safe numbers', () => {
    const [point] = toPoolStatsHistory([
      {
        id: 1,
        timestamp: new Date(1000),
        runtime: 5,
        users: 10,
        workers: 20,
        hashrate1m: '123000000000000000',
        hashrate7d: BigInt(5),
        accepted: BigInt(9),
        SPS1m: 1.5,
        SPS5m: null,
      } as unknown as PoolStats,
    ]);

    expect(point).toMatchObject({
      timestamp: 1000,
      users: 10,
      workers: 20,
      hashrate1m: 123e15,
      hashrate7d: 5,
      SPS1m: 1.5,
      SPS5m: 0,
    });
    expect(point).not.toHaveProperty('id');
    expect(point).not.toHaveProperty('runtime');
    expect(point).not.toHaveProperty('accepted');
    expect(() => JSON.stringify(point)).not.toThrow();
  });
});

describe('user and worker history', () => {
  const row = { timestamp: new Date(1000), hashrate5m: '7', shares: '9' };

  it('includes workerCount for users only', () => {
    const [user] = toUserStatsHistory([
      { ...row, workerCount: 3 } as unknown as UserStats,
    ]);
    const [worker] = toWorkerStatsHistory([row as unknown as WorkerStats]);

    expect(user).toMatchObject({ hashrate5m: 7, workerCount: 3 });
    expect(worker).toMatchObject({ timestamp: 1000, hashrate5m: 7 });
    // UserStatsCharts uses this to decide whether to show the worker chart
    expect(worker).not.toHaveProperty('workerCount');
    expect(user).not.toHaveProperty('shares');
  });
});

describe('findStatsDayAgo', () => {
  const latest = new Date('2026-12-26T12:00:00Z');
  const hoursAgo = (hours: number) => ({
    timestamp: new Date(latest.getTime() - hours * 60 * 60 * 1000),
  });

  it('picks the row closest to 24 hours ago on either side', () => {
    const rows = [0, 12, 23.5, 24.2, 48].map(hoursAgo);
    expect(findStatsDayAgo(rows, latest)).toBe(rows[3]);
    expect(findStatsDayAgo(rows.slice(0, 3), latest)).toBe(rows[2]);
  });

  it('returns null when no row is within an hour of 24 hours ago', () => {
    expect(findStatsDayAgo([0, 12, 22.9, 25.1].map(hoursAgo), latest)).toBeNull();
    expect(findStatsDayAgo([], latest)).toBeNull();
  });
});
