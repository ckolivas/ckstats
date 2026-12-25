import { NextResponse } from 'next/server';

import { getHistoricalPoolStats } from '../../../../lib/api';
import { toPoolStatsHistory } from '../../../../utils/statsHistory';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const historicalStats = await getHistoricalPoolStats();

    return NextResponse.json(toPoolStatsHistory(historicalStats), {
      headers: { 'Cache-Control': 'public, max-age=30' },
    });
  } catch (error) {
    console.error('Error fetching historical pool stats:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
