import { Button } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <main className="section-pad text-center">
      <h1>Page not found</h1>
      <p className="mt-4">The page you are looking for has moved or does not exist.</p>
      <Button href="/" className="mt-6">Back to home</Button>
    </main>
  );
}
