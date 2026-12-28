'use client';

import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { login } from '@/lib/api/auth';
import { ApiRequestError } from '@/lib/api/client';
import { resolveLandingPath } from '@/lib/auth/permissions';
import { loginSchema, type LoginInput } from '@/lib/validators/auth';

export default function LoginPage() {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginInput) => {
    try {
      const user = await login(data);
      const next = new URLSearchParams(window.location.search).get('next');
      const destination = resolveLandingPath(user.permissions, next);
      if (!destination) {
        setError('root', { message: 'Your account does not have access to this area.' });
        return;
      }
      // Full load, so protected pages render with the new session.
      window.location.assign(destination);
    } catch (error) {
      const known = error instanceof ApiRequestError && (error.status === 401 || error.status === 429);
      setError('root', { message: known ? error.message : 'Unable to log in right now. Please try again.' });
    }
  };

  return (
    <main className="section-pad">
      <div className="mx-auto max-w-md border-2 border-ink bg-cream-dark p-8 shadow-hard">
        <h1 className="text-h2">Log in</h1>
        {/* method="post" keeps credentials out of the URL if submitted before hydration. */}
        <form method="post" onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
          <Input label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
          <Input
            label="Password"
            type="password"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register('password')}
          />
          {errors.root && (
            <p role="alert" className="text-caption text-danger">
              {errors.root.message}
            </p>
          )}
          <Button type="submit" disabled={isSubmitting} className="w-full">
            Log in
          </Button>
        </form>
        <p className="mt-6 border-t border-ink/25 pt-4 text-caption">
          Member accounts are coming soon. To join, see{' '}
          <Link href="/membership" className="underline underline-offset-4">
            Membership
          </Link>{' '}
          or{' '}
          <Link href="/contact" className="underline underline-offset-4">
            contact the secretariat
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
