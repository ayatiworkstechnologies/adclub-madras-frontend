'use client';

import { useState } from 'react';
import { AdminButton } from '@/components/admin/ui/Button';
import { ConfirmDialog, Dialog } from '@/components/admin/ui/Dialog';
import { SelectField, TextField } from '@/components/admin/ui/Field';
import { adminErrorMessage } from '@/lib/api/adminError';
import { createPasswordLink, createUser, endSessions, refusedFields, updateUser, type UserInput } from '@/lib/api/users';
import type { PasswordLink, RoleItem, UserItem } from '@/types/admin';

interface Props {
  /** Null adds an account. */
  user: UserItem | null;
  open: boolean;
  roles: RoleItem[];
  isSelf: boolean;
  onClose: () => void;
  onDone: (message: string) => void;
  onLink: (name: string, link: PasswordLink) => void;
}

type Action = 'save' | 'link' | 'sessions' | 'active';
type Errors = Partial<Record<keyof UserInput, string>>;

const MESSAGES: Record<keyof UserInput, string> = {
  full_name: 'Enter a name of up to 150 characters',
  email: 'Enter a full email address',
  role: 'Choose a role',
};

/** Adds or edits one account. */
export function UserDialog({ user, open, roles, isSelf, onClose, onDone, onLink }: Props) {
  const [input, setInput] = useState<UserInput>({ full_name: user?.full_name ?? '', email: user?.email ?? '', role: user ? (user.roles[0] ?? '') : '' });
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<Action | null>(null);
  const [asking, setAsking] = useState<'sessions' | 'active' | null>(null);

  const change = (name: keyof UserInput, value: string) => {
    setInput((i) => ({ ...i, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const run = async (action: Action, work: () => Promise<void>, failed: string) => {
    setBusy(action);
    setError(null);
    try {
      await work();
    } catch (e) {
      const fields = refusedFields(e)?.filter((f): f is keyof UserInput => f in MESSAGES);
      if (fields?.length) setErrors(Object.fromEntries(fields.map((f) => [f, MESSAGES[f]])));
      else setError(adminErrorMessage(e, failed));
    } finally {
      setBusy(null);
      setAsking(null);
    }
  };

  const save = () => {
    const tidy = { ...input, full_name: input.full_name.trim(), email: input.email.trim() };
    const missing: Errors = {};
    if (!tidy.full_name) missing.full_name = MESSAGES.full_name;
    if (!/^\S+@\S+\.\S+$/.test(tidy.email)) missing.email = MESSAGES.email;
    if (!tidy.role) missing.role = MESSAGES.role;
    if (Object.keys(missing).length > 0) {
      setErrors(missing);
      return;
    }
    run(
      'save',
      async () => {
        if (!user) {
          const made = await createUser(tidy);
          onLink(made.user.full_name, made.password_link);
          return;
        }
        // One's own role cannot be changed, so it is not sent.
        await updateUser(user.id, isSelf ? { full_name: tidy.full_name, email: tidy.email } : tidy);
        onDone('Account saved');
      },
      user ? 'The account was not saved. Try again.' : 'The account was not added. Try again.',
    );
  };

  const role = roles.find((r) => r.code === input.role);
  const options = [...(input.role ? [] : [{ value: '', label: 'Choose a role' }]), ...roles.map((r) => ({ value: r.code, label: r.name }))];

  return (
    <>
      <Dialog
        open={open}
        title={user ? user.full_name : 'Add administrator'}
        busy={busy !== null}
        onClose={onClose}
        footer={
          <>
            <AdminButton disabled={busy !== null} onClick={onClose}>
              Cancel
            </AdminButton>
            <AdminButton variant="primary" type="submit" form="user-form" busy={busy === 'save'} busyLabel="Saving…" disabled={busy !== null}>
              {user ? 'Save' : 'Add administrator'}
            </AdminButton>
          </>
        }
      >
        <form
          id="user-form"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
          className="space-y-4"
        >
          <TextField label="Full name" required value={input.full_name} maxLength={150} error={errors.full_name} disabled={busy !== null} autoComplete="off" onChange={(e) => change('full_name', e.target.value)} />
          <TextField
            label="Email"
            required
            type="email"
            value={input.email}
            maxLength={255}
            error={errors.email}
            disabled={busy !== null}
            autoComplete="off"
            hint="Used to log in."
            onChange={(e) => change('email', e.target.value)}
          />
          <SelectField
            label="Role"
            required
            value={input.role}
            options={options}
            error={errors.role}
            disabled={busy !== null || isSelf}
            hint={isSelf ? 'You cannot change your own role.' : (role?.description ?? undefined)}
            onChange={(e) => change('role', e.target.value)}
          />
          {!user && <p className="text-ink/75">After this you get a link to send them, with which they choose their own password.</p>}
        </form>
        {user && !isSelf && (
          <section aria-label="Access" className="mt-5 border-t border-ink/25 pt-5">
            <h3 className="mb-3 text-lg font-semibold text-green normal-case not-italic">Access</h3>
            <div className="flex flex-wrap gap-3">
              {user.is_active && (
                <>
                  <AdminButton
                    disabled={busy !== null}
                    busy={busy === 'link'}
                    busyLabel="Making link…"
                    onClick={() => run('link', async () => onLink(user.full_name, await createPasswordLink(user.id)), 'The link was not made. Try again.')}
                  >
                    Reset password
                  </AdminButton>
                  <AdminButton disabled={busy !== null || user.active_sessions === 0} onClick={() => setAsking('sessions')}>
                    Log out everywhere
                  </AdminButton>
                </>
              )}
              <AdminButton disabled={busy !== null} onClick={() => setAsking('active')}>
                {user.is_active ? 'Deactivate' : 'Activate'}
              </AdminButton>
            </div>
            {user.is_active && <p className="mt-3 text-base text-ink/75">Reset password makes a one-time link. The present password keeps working until the link is used.</p>}
          </section>
        )}
        {error && (
          <p role="alert" className="mt-4 font-semibold text-danger">
            {error}
          </p>
        )}
      </Dialog>
      {user && (
        <>
          <ConfirmDialog
            open={asking === 'sessions'}
            title="Log out everywhere?"
            description={`${user.full_name} is logged out on every device at once and has to log in again. Unsaved work there is lost.`}
            confirmLabel="Log out everywhere"
            busyLabel="Logging out…"
            destructive
            busy={busy === 'sessions'}
            onClose={() => setAsking(null)}
            onConfirm={() =>
              run(
                'sessions',
                async () => {
                  await endSessions(user.id);
                  onDone(`${user.full_name} was logged out everywhere`);
                },
                'The account was not logged out. Try again.',
              )
            }
          />
          <ConfirmDialog
            open={asking === 'active'}
            title={user.is_active ? 'Deactivate this account?' : 'Activate this account?'}
            description={
              user.is_active
                ? `${user.full_name} is logged out at once and cannot log in. Their work stays, and you can activate the account again.`
                : `${user.full_name} can log in again with their old password and role.`
            }
            confirmLabel={user.is_active ? 'Deactivate' : 'Activate'}
            busyLabel="Saving…"
            destructive={user.is_active}
            busy={busy === 'active'}
            onClose={() => setAsking(null)}
            onConfirm={() =>
              run(
                'active',
                async () => {
                  await updateUser(user.id, { is_active: !user.is_active });
                  onDone(user.is_active ? 'Account deactivated' : 'Account activated');
                },
                'The account was not changed. Try again.',
              )
            }
          />
        </>
      )}
    </>
  );
}
