'use client';

import ErrorRecovery from '../components/ErrorRecovery';

export default function Error({ error }: { error: Error }) {
  return <ErrorRecovery error={error} />;
}
