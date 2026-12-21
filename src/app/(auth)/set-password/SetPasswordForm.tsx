'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { setPassword } from '@/lib/api/auth';
import { ApiRequestError } from '@/lib/api/client';
import { setPasswordSchema, type SetPasswordInput } from '@/lib/validators/password';

export function SetPasswordForm() {
  const [done, setDone] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SetPasswordInput>({ resolver: zodResolver(setPasswordSchema) });

  const onSubmit = async ({ password }: SetPasswordInput) => {
    const token = window.location.hash.slice(1);
    if (token.length < 20) {
      setError('root', { message: 'This link is incomplete. Open it again exactly as you received it.' });
      return;
    }
    try {
      await setPassword(token, password);
      window.history.replaceState(null, '', window.location.pathname);
      setDone(true);
    } catch (error) {
      const known = error instanceof ApiRequestError && error.status === 400;
      setError('root', { message: known ? error.message : 'Your password was not saved. Please try again.' });
    }
  };

  if (done) {
    return (
      <div role="status" className="mt-6 space-y-4">
        <p>Your password is saved. Log in with your email address and this password.</p>
        <Link href="/login" className="font-semibold underline underline-offset-4">
          Go to log in
        </Link>
      </div>
    );
  }

  return (
    <form method="post" onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
      <p>Use at least 12 characters. A short sentence works well.</p>
      <Input label="New password" type="password" autoComplete="new-password" error={errors.password?.message} {...register('password')} />
      <Input label="New password again" type="password" autoComplete="new-password" error={errors.repeat?.message} {...register('repeat')} />
      {errors.root && (
        <p role="alert" className="text-caption text-danger">
          {errors.root.message}
        </p>
      )}
      <Button type="submit" disabled={isSubmitting} className="w-full">
        Save password
      </Button>
    </form>
  );
}
