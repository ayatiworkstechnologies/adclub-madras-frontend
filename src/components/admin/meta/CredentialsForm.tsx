'use client';

import { useState, type FormEvent } from 'react';
import { AdminButton } from '@/components/admin/ui/Button';
import { ConfirmDialog } from '@/components/admin/ui/Dialog';
import { TextAreaField, TextField } from '@/components/admin/ui/Field';
import { Panel } from '@/components/admin/ui/Panel';
import { Skeleton } from '@/components/admin/ui/Skeleton';
import { AdminError } from '@/components/admin/ui/States';
import { useToast } from '@/components/admin/ui/Toaster';
import { formatDateTime } from '@/lib/admin/format';
import { adminErrorMessage } from '@/lib/api/adminError';
import { ApiRequestError } from '@/lib/api/client';
import { metaCredentials, removeMetaCredentials, saveMetaCredentials } from '@/lib/api/meta';
import type { MetaCredentials } from '@/types/admin';
import { useLoad } from './shared';

/** Meta details entered in the CMS. The token and app secret are sent once, checked with Meta,
 *  stored encrypted on the server and never shown again: only the token's last 4 characters. */
export function CredentialsForm({ onChanged }: { onChanged: () => void }) {
  const notify = useToast();
  const saved = useLoad((signal) => metaCredentials(signal), 'credentials');
  const c = saved.data;
  const [form, setForm] = useState<{ account: string; token: string; appId: string; secret: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<'save' | 'remove' | null>(null);
  const [confirming, setConfirming] = useState(false);

  if (saved.error && !c) return <AdminError title="The Meta details did not load" description={saved.error} onRetry={saved.reload} />;
  if (!c) return <Skeleton className="h-72" />;

  if (c.source === 'server') {
    return (
      <Panel title="Meta details" description="Set in the API’s settings file on the server. Change them there.">
        <p>
          Ad account <strong>{c.ad_account_id}</strong>
          {c.app_id ? (
            <>
              , app <strong>{c.app_id}</strong>
            </>
          ) : null}
          .
        </p>
      </Panel>
    );
  }

  const values = form ?? { account: c.ad_account_id, token: '', appId: c.app_id, secret: '' };
  const set = (key: keyof typeof values) => (e: { target: { value: string } }) => setForm({ ...values, [key]: e.target.value });
  const hasToken = c.source === 'cms';
  const secretKept = c.app_secret_set && values.appId.trim() === c.app_id;

  const apply = (next: MetaCredentials, message: string) => {
    saved.setData(next);
    setForm(null);
    setError(null);
    notify('success', message);
    onChanged();
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setBusy('save');
    setError(null);
    try {
      const next = await saveMetaCredentials({ ad_account_id: values.account, access_token: values.token, app_id: values.appId, app_secret: values.appId.trim() ? values.secret : '' });
      apply(next, 'Saved. Meta accepted the details.');
    } catch (err) {
      // This endpoint's 422 and 503 messages are written for staff: what Meta said, or what to fix
      const own = err instanceof ApiRequestError && (err.status === 422 || err.status === 503);
      setError(own ? err.message : adminErrorMessage(err, 'The details were not saved. Try again.'));
    } finally {
      setBusy(null);
    }
  };

  const remove = async () => {
    setBusy('remove');
    try {
      apply(await removeMetaCredentials(), 'Disconnected. The figures already copied are kept.');
    } catch (err) {
      notify('error', adminErrorMessage(err, 'That did not work. Try again.'));
    } finally {
      setBusy(null);
      setConfirming(false);
    }
  };

  return (
    <Panel
      title="Meta details"
      description="The ad account and a system user’s access token with ads_read only. They are checked with Meta before saving, stored encrypted on the server, and never shown again."
    >
      {!c.can_save ? (
        <p role="status" className="border-2 border-ink bg-ivory p-4 font-semibold">
          The server cannot store Meta details yet. Its administrator must first set CREDENTIALS_KEY in the API’s settings file.
        </p>
      ) : (
        <form onSubmit={save} className="space-y-5" autoComplete="off" noValidate>
          {c.unreadable && (
            <p role="alert" className="border-2 border-danger p-3 font-semibold">
              The saved details can no longer be read on this server. Enter the token, and the app secret if any, again.
            </p>
          )}
          {hasToken && (
            <p className="text-ink/75">
              Saved {c.updated_at ? formatDateTime(c.updated_at) : ''}
              {c.updated_by ? ` by ${c.updated_by}` : ''}. Token ending <strong className="font-mono">…{c.token_hint}</strong>
              {c.app_secret_set ? ', with the app secret' : ''}.
            </p>
          )}
          <TextField label="Ad account ID" placeholder="act_1234567890" value={values.account} onChange={set('account')} spellCheck={false} inputMode="text" className="max-w-md" required />
          <TextAreaField
            label="Access token"
            rows={3}
            value={values.token}
            onChange={set('token')}
            spellCheck={false}
            required={!hasToken}
            placeholder={hasToken ? 'Leave empty to keep the saved token' : 'EAA…'}
            hint="From Business settings › System users › Generate token, with ads_read only. Not your personal login."
          />
          <div className="grid gap-5 md:grid-cols-2">
            <TextField label="App ID" required={false} value={values.appId} onChange={set('appId')} inputMode="numeric" spellCheck={false} hint="With the app secret, every request is signed and the token’s permissions are checked." />
            <TextField
              label="App secret"
              required={false}
              type="password"
              autoComplete="new-password"
              value={values.secret}
              onChange={set('secret')}
              disabled={!values.appId.trim()}
              placeholder={secretKept ? 'Leave empty to keep the saved secret' : ''}
            />
          </div>
          {error && (
            <p role="alert" className="font-semibold text-danger">
              {error}
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <AdminButton type="submit" variant="primary" busy={busy === 'save'} busyLabel="Checking with Meta…">
              {hasToken ? 'Save changes' : 'Save and connect'}
            </AdminButton>
            {hasToken && (
              <AdminButton variant="quiet" onClick={() => setConfirming(true)} disabled={busy !== null}>
                Disconnect
              </AdminButton>
            )}
          </div>
        </form>
      )}
      <ConfirmDialog
        open={confirming}
        title="Disconnect Meta Ads?"
        description="The saved token and app secret are deleted, and syncing stops. The figures already copied stay. To connect again, enter the details again."
        confirmLabel="Disconnect"
        busyLabel="Disconnecting…"
        destructive
        busy={busy === 'remove'}
        onConfirm={remove}
        onClose={() => setConfirming(false)}
      />
    </Panel>
  );
}
