'use client';

import HistoryLoader from './HistoryLoader';
import UserStatsCharts from './UserStatsCharts';
import type {
  UserStatsHistoryPoint,
  WorkerStatsHistoryPoint,
} from '../utils/statsHistory';

interface UserStatsHistoryProps {
  address: string;
  // Omit for the user's own stats; '' is the unnamed worker
  workerName?: string;
}

export default function UserStatsHistory({
  address,
  workerName,
}: UserStatsHistoryProps) {
  const params = new URLSearchParams({ address });
  if (workerName !== undefined) params.set('worker', workerName);

  return (
    <HistoryLoader<UserStatsHistoryPoint | WorkerStatsHistoryPoint>
      url={`/api/users/history?${params}`}
      loadingHeight="h-[21rem]"
    >
      {(data) => <UserStatsCharts userStats={data} />}
    </HistoryLoader>
  );
}
