'use client';

import { useState } from 'react';
import { MediaThumb } from '@/components/admin/media/MediaThumb';
import { AdminButton } from '@/components/admin/ui/Button';
import { Dialog } from '@/components/admin/ui/Dialog';
import { useToast } from '@/components/admin/ui/Toaster';
import { mediaSummary } from '@/lib/admin/media';
import { adminErrorMessage } from '@/lib/api/adminError';
import { refreshSite } from '@/lib/api/content';
import type { MediaItem } from '@/types/admin';

/** Asks before publishing makes private files public. The API refuses to publish without it. */
export function PrivateMediaDialog({ files, onConfirm, onClose }: { files: MediaItem[] | null; onConfirm: (ids: number[]) => void; onClose: () => void }) {
  const one = files?.length === 1;
  return (
    <Dialog
      open={files !== null}
      title={one ? 'Make this file public?' : 'Make these files public?'}
      onClose={onClose}
      footer={
        <>
          <AdminButton onClick={onClose}>Cancel</AdminButton>
          <AdminButton variant="primary" onClick={() => files && onConfirm(files.map((f) => f.id))}>
            Make public and publish
          </AdminButton>
        </>
      }
    >
      <p>
        {one ? 'This content uses a private file.' : 'This content uses private files.'} Once published, anyone can open {one ? 'it' : 'them'}. Nothing has been
        published yet.
      </p>
      <ul className="mt-4 space-y-3">
        {files?.map((file) => (
          <li key={file.id} className="flex items-center gap-4">
            <MediaThumb item={file} className="h-16 w-24 shrink-0 border border-ink/25" />
            <div className="min-w-0">
              <p className="leading-snug font-bold [overflow-wrap:anywhere]">{file.title}</p>
              <p className="text-base text-ink/75">{mediaSummary(file)}</p>
            </div>
          </li>
        ))}
      </ul>
    </Dialog>
  );
}

/** Shown when a change was saved but the website did not confirm that it shows it. */
export function RefreshNotice({ slug, onDone }: { slug: string; onDone: () => void }) {
  const notify = useToast();
  const [busy, setBusy] = useState(false);

  const retry = async () => {
    setBusy(true);
    try {
      if ((await refreshSite(slug)).site_refreshed === false) notify('error', 'The website did not respond. Try again in a moment.');
      else {
        notify('success', 'The website is up to date');
        onDone();
      }
    } catch (e) {
      notify('error', adminErrorMessage(e, 'The website was not refreshed. Try again.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div role="alert" className="mb-6 border-2 border-danger bg-white p-5">
      <p className="text-lg font-bold text-danger">The website may still show the old version</p>
      <p className="mt-1 max-w-[65ch]">
        Your change is saved, but the website did not confirm it. It checks for changes by itself about every five minutes. If the old version stays, tell the
        site’s administrator.
      </p>
      <AdminButton className="mt-4" busy={busy} busyLabel="Refreshing…" onClick={retry}>
        Refresh the website now
      </AdminButton>
    </div>
  );
}
