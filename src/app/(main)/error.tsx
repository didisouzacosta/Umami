'use client';
import { ErrorState } from '@/components/common/ErrorState';
import { getErrorDigest } from '@/components/common/error-digest';

export default function RouteError({ error, reset }: { error: unknown; reset: () => void }) {
  return <ErrorState fill="page" code={getErrorDigest(error)} onRetry={() => reset()} />;
}
