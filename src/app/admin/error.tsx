'use client';

import { useEffect } from 'react';
import { AdminError } from '@/components/admin/ui/States';

export default function AdminErrorBoundary({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return <AdminError title="This page did not load" description="Something failed while opening it. Try again, or go back to the dashboard." onRetry={retry} />;
}
