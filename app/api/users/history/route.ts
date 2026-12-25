import { NextResponse } from 'next/server';

import { getUserHistoricalStats, getWorkerWithStats } from '../../../../lib/api';
import {
  toUserStatsHistory,
  toWorkerStatsHistory,
} from '../../../../utils/statsHistory';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const address = searchParams.get('address');
  const workerName = searchParams.get('worker');

  if (!address) {
    return NextResponse.json({ error: 'Address is required' }, { status: 400 });
  }

  try {
    // An empty worker name is valid: it is the unnamed worker
    const history =
      workerName === null
        ? toUserStatsHistory(await getUserHistoricalStats(address))
        : toWorkerStatsHistory(
            (await getWorkerWithStats(address, workerName))?.stats ?? []
          );

    return NextResponse.json(history, {
      headers: { 'Cache-Control': 'public, max-age=30' },
    });
  } catch (error) {
    console.error('Error fetching historical user stats:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
