'use client';
import { Button } from '@/components/ui/Button';

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="border-2 border-danger bg-white p-6">
      <h3 className="text-danger">Could not load this</h3>
      <p className="mt-2">{message}</p>
      {onRetry && (
        <Button variant="secondary" className="mt-4" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
