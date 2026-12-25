export const revalidate = 60;

import PoolStatsDisplay from '../components/PoolStatsDisplay';
import PoolStatsHistory from '../components/PoolStatsHistory';
import TopUserDifficulties from '../components/TopUserDifficulties';
import TopUserHashrates from '../components/TopUserHashrates';
import { getLatestPoolStats, getPoolStatsDayAgo } from '../lib/api';
import { serializeData } from '../utils/helpers';

export default async function Home() {
  try {
    const latestStatsORM = await getLatestPoolStats();

    if (!latestStatsORM) {
      return (
        <main className="container mx-auto p-4">
          <p>No stats available at the moment. Please try again later.</p>
        </main>
      );
    }

    const latestStats = serializeData(latestStatsORM);
    const pastStats = serializeData(
      await getPoolStatsDayAgo(latestStatsORM.timestamp)
    );

    return (
      <main className="container mx-auto p-4">
        <PoolStatsDisplay stats={latestStats} pastStats={pastStats} />
        <PoolStatsHistory />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
          <TopUserDifficulties />
          <TopUserHashrates />
        </div>
      </main>
    );
  } catch (error) {
    console.error('Error fetching pool stats:', error);
    return (
      <main className="container mx-auto p-4">
        <p>
          An error occurred while fetching the stats. Please try again later.
        </p>
      </main>
    );
  }
}
