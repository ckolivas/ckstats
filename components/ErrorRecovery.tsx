'use client';

import { useEffect } from 'react';

import { claimErrorReload } from '../utils/errorRecovery';

export default function ErrorRecovery({ error }: { error: Error }) {
  useEffect(() => {
    console.error('Page error:', error);
    if (claimErrorReload(error, () => window.sessionStorage)) {
      window.location.reload();
    }
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
      <h1 className="text-4xl font-bold mb-4">Something went wrong</h1>
      <p className="text-xl mb-4">
        The page could not be loaded, possibly because the connection was
        interrupted.
      </p>
      <button
        className="btn btn-primary"
        onClick={() => window.location.reload()}
      >
        Retry
      </button>
    </div>
  );
}
