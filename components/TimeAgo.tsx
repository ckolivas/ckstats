'use client';

import { formatTimeAgo } from '../utils/helpers';

// Depends on the current time, so load it with `ssr: false` on cached pages:
// server-rendered text would be stale by the time the browser hydrates it.
export default function TimeAgo({ date }: { date: Date | number | string }) {
  return <>{formatTimeAgo(date)}</>;
}
