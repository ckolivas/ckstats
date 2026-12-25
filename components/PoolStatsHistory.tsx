'use client';

import HistoryLoader from './HistoryLoader';
import PoolStatsChart from './PoolStatsChart';
import type { PoolStatsHistoryPoint } from '../utils/statsHistory';

export default function PoolStatsHistory() {
  return (
    <HistoryLoader<PoolStatsHistoryPoint>
      url="/api/pool-stats/history"
      loadingHeight="h-[66rem]"
    >
      {(data) => <PoolStatsChart data={data} />}
    </HistoryLoader>
  );
}
