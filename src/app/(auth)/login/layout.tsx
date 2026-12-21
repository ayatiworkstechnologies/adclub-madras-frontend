import type { Metadata } from 'next';

// The sign-in page is a client component, so its metadata lives here.
export const metadata: Metadata = { title: 'Log in', robots: { index: false, follow: false } };

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
