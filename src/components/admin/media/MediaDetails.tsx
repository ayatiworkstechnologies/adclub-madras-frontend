'use client';

import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { AdminButton } from '@/components/admin/ui/Button';
import { ConfirmDialog, Dialog } from '@/components/admin/ui/Dialog';
import { TextAreaField, TextField } from '@/components/admin/ui/Field';
import { LoadingRegion, Skeleton } from '@/components/admin/ui/Skeleton';
import { AdminError } from '@/components/admin/ui/States';
import { formatBytes, formatDateTime } from '@/lib/admin/format';
import { formatDimensions, mediaTypeLabel } from '@/lib/admin/media';
import { adminErrorMessage } from '@/lib/api/adminError';
import { deleteMedia, getMedia, setMediaVisibility, updateMedia } from '@/lib/api/media';
import { cn } from '@/lib/utils/cn';
import type { MediaDetail } from '@/types/admin';
import { VisibilityTag } from './MediaGrid';
import { MediaThumb } from './MediaThumb';

export interface MediaAbilities {
  canUpload: boolean;
  canPublish: boolean;
  canDelete: boolean;
}

interface Props extends MediaAbilities {
  id: number;
  open: boolean;
  onClose: () => void;
  /** The item was edited. */
  onChanged: () => void;
  onDeleted: (title: string) => void;
}

const linkClass = 'font-semibold underline decoration-ink/40 underline-offset-4 hover:decoration-ink';

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap justify-between gap-x-4 border-b border-ink/15 py-1.5 last:border-0">
      <dt className="text-ink/75">{label}</dt>
      <dd className="min-w-0 font-semibold [overflow-wrap:anywhere]">{children}</dd>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-1 text-lg leading-tight font-bold normal-case not-italic">{title}</h3>
      {children}
    </section>
  );
}

/**
 * Everything about one item. Give it a new `key` each time it opens, so it starts
 * fresh. Messages appear inside, because notifications sit behind an open dialog.
 */
export function MediaDetails({ id, open, onClose, onChanged, onDeleted, canUpload, canPublish, canDelete }: Props) {
  const [item, setItem] = useState<MediaDetail | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [title, setTitle] = useState('');
  const [alt, setAlt] = useState('');
  const [busy, setBusy] = useState<'save' | 'visibility' | 'delete' | null>(null);
  const [notice, setNotice] = useState<{ failed: boolean; text: string } | null>(null);
  const [confirm, setConfirm] = useState<'delete' | 'discard' | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    getMedia(id, controller.signal)
      .then((found) => {
        if (controller.signal.aborted) return;
        setItem(found);
        setTitle(found.title);
        setAlt(found.alt);
        setLoadError(null);
      })
      .catch((e: unknown) => {
        if (!controller.signal.aborted) setLoadError(adminErrorMessage(e, 'The CMS server did not respond as expected.'));
      });
    return () => controller.abort();
  }, [id, attempt]);

  const dirty = item !== null && (title.trim() !== item.title || alt.trim() !== item.alt);
  const titleError = item && !title.trim() ? 'Enter a title' : undefined;
  const used = item !== null && item.usages.length > 0;

  const run = async (kind: 'save' | 'visibility', action: () => Promise<MediaDetail>, success: string, fallback: string) => {
    setBusy(kind);
    setNotice(null);
    try {
      const next = await action();
      setItem(next);
      if (kind === 'save') {
        setTitle(next.title);
        setAlt(next.alt);
      }
      setNotice({ failed: false, text: success });
      onChanged();
    } catch (e) {
      setNotice({ failed: true, text: adminErrorMessage(e, fallback) });
    } finally {
      setBusy(null);
    }
  };

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!item || titleError || !dirty || busy) return;
    void run('save', () => updateMedia(item.id, { title: title.trim(), alt: alt.trim() }), 'Details saved', 'The details were not saved. Try again.');
  };

  const remove = async () => {
    if (!item) return;
    setBusy('delete');
    try {
      await deleteMedia(item.id);
      setConfirm(null);
      onDeleted(item.title);
    } catch (e) {
      setConfirm(null);
      setNotice({ failed: true, text: adminErrorMessage(e, 'The file was not deleted. Try again.') });
    } finally {
      setBusy(null);
    }
  };

  const copyLink = async (url: string) => {
    try {
      await navigator.clipboard.writeText(new URL(url, window.location.origin).href);
      setNotice({ failed: false, text: 'Link copied' });
    } catch {
      setNotice({ failed: true, text: 'The browser did not allow copying. Open the file and copy its address.' });
    }
  };

  return (
    <>
      <Dialog
        open={open}
        size="lg"
        title={item?.title ?? 'File details'}
        busy={busy !== null}
        onClose={() => (dirty ? setConfirm('discard') : onClose())}
        footer={
          item && (
            <>
              <p aria-live="polite" className={cn('mr-auto min-w-0 font-semibold', notice?.failed ? 'text-danger' : 'text-green')}>
                {notice?.text}
              </p>
              {canDelete && (
                <AdminButton variant="danger" disabled={used || busy !== null} aria-describedby={used ? 'media-usage' : undefined} onClick={() => setConfirm('delete')}>
                  Delete file
                </AdminButton>
              )}
              {canUpload && (
                <AdminButton type="submit" form="media-details" variant="primary" disabled={!dirty || !!titleError || busy !== null} busy={busy === 'save'} busyLabel="Saving…">
                  Save details
                </AdminButton>
              )}
            </>
          )
        }
      >
        {loadError ? (
          <AdminError title="The file did not load" description={loadError} onRetry={() => setAttempt((n) => n + 1)} />
        ) : !item ? (
          <LoadingRegion label="Loading file details" className="grid gap-6 @3xl:grid-cols-2">
            <Skeleton className="aspect-[4/3] w-full" />
            <div className="space-y-4">
              <Skeleton className="h-11 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </LoadingRegion>
        ) : (
          <div className="grid items-start gap-6 @3xl:grid-cols-2 @3xl:gap-8">
            <div className="min-w-0">
              <MediaThumb item={item} large className="h-56 @3xl:h-[min(24rem,45dvh)] w-full border-2 border-ink" />
              <p className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
                <a href={item.preview_url} target="_blank" rel="noopener" className={linkClass}>
                  {item.kind === 'image' ? 'Open website copy' : 'Open PDF'}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
                <a href={item.original_url} download={item.original_name} className={linkClass}>
                  Download original
                </a>
              </p>
              <dl className="mt-4 text-base">
                <Fact label="Original file">{item.original_name}</Fact>
                <Fact label="Type">{mediaTypeLabel(item)}</Fact>
                <Fact label="Original size">
                  {item.width && item.height && `${formatDimensions(item.width, item.height)} px, `}
                  {formatBytes(item.size_bytes)}
                </Fact>
                {item.web_width && item.web_height && item.web_size_bytes && (
                  <Fact label="Website copy">
                    {formatDimensions(item.web_width, item.web_height)} px, {formatBytes(item.web_size_bytes)}
                  </Fact>
                )}
                <Fact label="Uploaded">
                  {formatDateTime(item.created_at)}
                  {item.uploaded_by && ` by ${item.uploaded_by}`}
                </Fact>
                {item.updated_at !== item.created_at && <Fact label="Last changed">{formatDateTime(item.updated_at)}</Fact>}
              </dl>
            </div>

            <div className="min-w-0 space-y-6">
              <form id="media-details" noValidate onSubmit={save} className="space-y-4">
                <TextField label="Title" hint="Helps the team find this file." required maxLength={255} value={title} error={titleError} disabled={!canUpload} onChange={(e) => setTitle(e.target.value)} />
                {item.kind === 'image' && (
                  <TextAreaField
                    label="Alt text"
                    hint="Describe the image for people who cannot see it. Leave it empty only for decoration."
                    rows={3}
                    maxLength={500}
                    value={alt}
                    disabled={!canUpload}
                    onChange={(e) => setAlt(e.target.value)}
                  />
                )}
              </form>

              <Section title="Website access">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <VisibilityTag item={item} />
                  <p className="min-w-0 grow basis-52">{item.is_public ? 'Anyone with the link can open this file.' : 'Only people logged in to the CMS can open this file.'}</p>
                </div>
                <div className="mt-3 flex flex-wrap gap-3">
                  {item.public_url && (
                    <AdminButton size="sm" onClick={() => copyLink(item.public_url!)}>
                      Copy link
                    </AdminButton>
                  )}
                  {canPublish && (
                    <AdminButton
                      size="sm"
                      disabled={(item.is_public && used) || busy !== null}
                      busy={busy === 'visibility'}
                      busyLabel="Changing…"
                      onClick={() =>
                        run('visibility', () => setMediaVisibility(item.id, !item.is_public), item.is_public ? 'The file is now private' : 'The file is now public', 'The setting was not changed. Try again.')
                      }
                    >
                      {item.is_public ? 'Make private' : 'Make public'}
                    </AdminButton>
                  )}
                </div>
              </Section>

              <Section title="Used in">
                {used ? (
                  <div id="media-usage">
                    <ul className="list-disc pl-5">
                      {item.usages.map((u, i) => (
                        <li key={i}>{u.name ? `${u.label}: ${u.name}` : u.label}</li>
                      ))}
                    </ul>
                    <p className="mt-1 text-base text-ink/75">Remove it from these places before deleting it or making it private.</p>
                  </div>
                ) : (
                  <p>Not used anywhere yet.</p>
                )}
              </Section>
            </div>
          </div>
        )}
      </Dialog>

      <ConfirmDialog
        open={confirm === 'delete'}
        title="Delete this file?"
        description={`“${item?.title}” and its original will be removed for good. This cannot be undone.`}
        confirmLabel="Delete file"
        busyLabel="Deleting…"
        destructive
        busy={busy === 'delete'}
        onConfirm={remove}
        onClose={() => setConfirm(null)}
      />
      <ConfirmDialog
        open={confirm === 'discard'}
        title="Discard your changes?"
        description="Your changes to the title or alt text are not saved."
        confirmLabel="Discard changes"
        busyLabel="Discarding…"
        destructive
        onConfirm={() => {
          setConfirm(null);
          onClose();
        }}
        onClose={() => setConfirm(null)}
      />
    </>
  );
}
