'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AdminButton } from '@/components/admin/ui/Button';
import { Dialog } from '@/components/admin/ui/Dialog';
import { TextField } from '@/components/admin/ui/Field';
import { useToast } from '@/components/admin/ui/Toaster';
import { changePassword } from '@/lib/api/auth';
import { ApiRequestError } from '@/lib/api/client';
import { changePasswordSchema, type ChangePasswordInput } from '@/lib/validators/password';

/** For one's own password. */
export function ChangePasswordDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const notify = useToast();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordInput>({ resolver: zodResolver(changePasswordSchema) });

  const close = () => {
    reset();
    onClose();
  };
  const onSubmit = async (data: ChangePasswordInput) => {
    try {
      await changePassword(data.current, data.password);
      close();
      notify('success', 'Password changed. Your other devices were logged out.');
    } catch (e) {
      const known = e instanceof ApiRequestError && (e.status === 400 || e.status === 429);
      if (known && e.status === 400) setError('current', { message: e.message });
      else setError('root', { message: known ? e.message : 'Your password was not changed. Try again.' });
    }
  };

  return (
    <Dialog
      open={open}
      title="Change password"
      busy={isSubmitting}
      onClose={close}
      footer={
        <>
          <AdminButton disabled={isSubmitting} onClick={close}>
            Cancel
          </AdminButton>
          <AdminButton variant="primary" type="submit" form="change-password" busy={isSubmitting} busyLabel="Saving…">
            Change password
          </AdminButton>
        </>
      }
    >
      <form id="change-password" method="post" noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <TextField label="Current password" type="password" autoComplete="current-password" error={errors.current?.message} {...register('current')} />
        <TextField label="New password" type="password" autoComplete="new-password" hint="At least 12 characters. A short sentence works well." error={errors.password?.message} {...register('password')} />
        <TextField label="New password again" type="password" autoComplete="new-password" error={errors.repeat?.message} {...register('repeat')} />
        {errors.root && (
          <p role="alert" className="font-semibold text-danger">
            {errors.root.message}
          </p>
        )}
      </form>
    </Dialog>
  );
}
