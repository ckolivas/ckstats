'use client';

import './globals.css';
import ErrorRecovery from '../components/ErrorRecovery';

// Replaces the root layout, so it needs its own <html> and <body>
export default function GlobalError({ error }: { error: Error }) {
  return (
    <html lang="en">
      <body>
        <ErrorRecovery error={error} />
      </body>
    </html>
  );
}
