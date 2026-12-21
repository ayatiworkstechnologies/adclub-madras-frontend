import type { Metadata } from 'next';
import { SetPasswordForm } from './SetPasswordForm';

export const metadata: Metadata = { title: 'Choose a password', robots: { index: false, follow: false } };

/** Opened from a one-time link made by a Super Admin. The token is after the #. */
export default function SetPasswordPage() {
  return (
    <main className="section-pad">
      <div className="mx-auto max-w-md border-2 border-ink bg-cream-dark p-8 shadow-hard">
        <h1 className="text-h2">Choose a password</h1>
        <SetPasswordForm />
      </div>
    </main>
  );
}
