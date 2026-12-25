'use client';

import { ReactNode } from 'react';

import { useQuery } from '@tanstack/react-query';

interface HistoryLoaderProps<T> {
  url: string;
  // Tailwind height matching the charts, so the page doesn't jump
  loadingHeight: string;
  children: (data: T[]) => ReactNode;
}

export default function HistoryLoader<T>({
  url,
  loadingHeight,
  children,
}: HistoryLoaderProps<T>) {
  const { data, isPending, isFetching, refetch } = useQuery<T[]>({
    queryKey: ['history', url],
    queryFn: async () => {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to fetch historical stats');
      }
      return response.json();
    },
    refetchOnWindowFocus: false,
  });

  if (isPending) {
    return (
      <div className={`mt-4 ${loadingHeight} flex justify-center pt-32`}>
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mt-4">
        <p className="mb-2">Historical data could not be loaded.</p>
        <button
          className="btn btn-primary btn-sm"
          onClick={() => refetch()}
          disabled={isFetching}
        >
          Retry
        </button>
      </div>
    );
  }

  if (data.length === 0) {
    return <p>Historical data is not available.</p>;
  }

  return <>{children(data)}</>;
}
