'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { AdminButton } from '@/components/admin/ui/Button';
import { DataTable, type Column } from '@/components/admin/ui/DataTable';
import { ConfirmDialog } from '@/components/admin/ui/Dialog';
import { PageHeader } from '@/components/admin/ui/PageHeader';
import { Panel } from '@/components/admin/ui/Panel';
import { useToast } from '@/components/admin/ui/Toaster';
import { formatDateTime } from '@/lib/admin/format';
import { adminErrorMessage } from '@/lib/api/adminError';
import { asConflict, asPrivateMedia, asProblems, getPage, publishPage } from '@/lib/api/content';
import type { MediaItem } from '@/types/admin';
import type { CollectionSummary, PageSummary, SectionSummary } from '@/types/content';
import { PrivateMediaDialog, RefreshNotice } from './PublishNotices';
import { CollectionState, hasUnpublished, PREVIEW_TAB, previewPath, StatusTag } from './status';
import { useOnReturn } from './useOnReturn';

const linkClass = 'font-semibold underline decoration-ink/40 underline-offset-4 hover:decoration-ink';

/** The sections of one page, with their state, and publishing for the page as a whole. */
export function PageOverview({ initial, canPublish }: { initial: PageSummary; canPublish: boolean }) {
  const notify = useToast();
  const [page, setPage] = useState(initial);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  /** Sections that stopped the page from being published, with the number of fields to fix. */
  const [blocked, setBlocked] = useState<{ section: SectionSummary; count: number }[]>([]);

  /** Private files to agree on before publishing. */
  const [privateFiles, setPrivateFiles] = useState<MediaItem[] | null>(null);
  /** The website did not confirm the last change. */
  const [stale, setStale] = useState(false);

  useOnReturn(() => {
    setBlocked([]);
    getPage(page.slug).then(setPage, () => {});
  });

  const waiting = page.sections.filter((s) => hasUnpublished(s.status));
  const started = page.sections.some((s) => s.status !== 'empty');

  const publish = async (makePublic: number[] = []) => {
    setPrivateFiles(null);
    setBusy(true);
    setBlocked([]);
    try {
      const live = await publishPage(page.slug, Object.fromEntries(waiting.map((s) => [s.key, s.version])), makePublic);
      setPage(live);
      setStale(live.site_refreshed === false);
      notify('success', `${page.title} published`);
    } catch (e) {
      const problems = asProblems(e);
      const files = asPrivateMedia(e);
      if (asConflict(e)) {
        // Show the current state before they decide again.
        const latest = await getPage(page.slug).catch(() => null);
        if (latest) setPage(latest);
        notify('error', 'Someone changed this page after you opened it, so nothing was published. Check the sections below, then publish again.');
      } else if (files) {
        setPrivateFiles(files);
      } else if (problems) {
        setBlocked(page.sections.map((section) => ({ section, count: problems.filter((p) => p.path[0] === section.key).length })).filter((b) => b.count > 0));
      } else {
        notify('error', adminErrorMessage(e, 'The page was not published. Try again.'));
      }
    } finally {
      setBusy(false);
      setAsking(false);
    }
  };

  const columns: Column<SectionSummary>[] = [
    {
      id: 'section',
      header: 'Section',
      cell: (s) => (
        <>
          <Link href={`/admin/pages/${page.slug}/${s.key}`} className={linkClass}>
            {s.label}
          </Link>
          <span className="block text-base text-ink/75 @max-xl:hidden">{s.description}</span>
        </>
      ),
    },
    { id: 'status', header: 'Status', cell: (s) => <StatusTag status={s.status} /> },
    { id: 'saved', header: 'Draft last saved', cell: (s) => (s.updated_at ? `${formatDateTime(s.updated_at)}${s.updated_by ? ` by ${s.updated_by}` : ''}` : 'Never') },
    { id: 'published', header: 'On the website since', cell: (s) => (s.published_at ? formatDateTime(s.published_at) : 'Not published') },
  ];

  const collectionColumns: Column<CollectionSummary>[] = [
    {
      id: 'collection',
      header: 'List',
      cell: (c) => (
        <>
          <Link href={`/admin/pages/${page.slug}/${c.key}`} className={linkClass}>
            {c.label}
          </Link>
          <span className="block text-base text-ink/75 @max-xl:hidden">{c.description}</span>
        </>
      ),
    },
    { id: 'published', header: 'Published', cell: (c) => `${c.published} of ${c.total}` },
    { id: 'waiting', header: 'Waiting', cell: (c) => <CollectionState collection={c} /> },
  ];

  return (
    <>
      <PageHeader
        title={page.title}
        description={page.description}
        actions={
          <>
            {started && (
              <a href={previewPath(page.slug)} target={PREVIEW_TAB} className="inline-flex min-h-11 items-center gap-2 border-2 border-ink bg-white px-4 text-body font-semibold transition-colors hover:bg-ink hover:text-ivory">
                Preview drafts
                <ExternalLink aria-hidden size={16} />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            )}
            {canPublish && (
              <AdminButton variant="primary" disabled={waiting.length === 0} onClick={() => setAsking(true)}>
                {waiting.length > 0 ? `Publish ${waiting.length} ${waiting.length === 1 ? 'section' : 'sections'}` : 'Nothing to publish'}
              </AdminButton>
            )}
          </>
        }
      />
      {stale && <RefreshNotice slug={page.slug} onDone={() => setStale(false)} />}
      {blocked.length > 0 && (
        <div role="alert" className="mb-6 border-2 border-danger bg-white p-5">
          <p className="text-lg font-bold text-danger">Nothing was published</p>
          <p className="mt-1">Finish these sections first. Pressing Publish inside a section marks the fields.</p>
          <ul className="mt-2 list-disc pl-5">
            {blocked.map(({ section, count }) => (
              <li key={section.key}>
                <Link href={`/admin/pages/${page.slug}/${section.key}`} className={linkClass}>
                  {section.label}
                </Link>
                : {count === 1 ? '1 field needs' : `${count} fields need`} attention
              </li>
            ))}
          </ul>
        </div>
      )}
      <Panel title="Sections" padded={false}>
        <DataTable caption={`Sections of ${page.title}`} columns={columns} rows={page.sections} rowKey={(s) => s.key} empty={null} />
      </Panel>
      {page.collections.length > 0 && (
        <Panel title="Lists" description="Records are published from their own list, not with the sections above." padded={false} className="mt-6">
          <DataTable caption={`Lists of ${page.title}`} columns={collectionColumns} rows={page.collections} rowKey={(c) => c.key} empty={null} />
        </Panel>
      )}
      <ConfirmDialog
        open={asking}
        title={`Publish ${page.title}?`}
        description={`These drafts go on the website together: ${waiting.map((s) => s.label).join(', ')}.`}
        confirmLabel="Publish"
        busyLabel="Publishing…"
        busy={busy}
        onConfirm={() => void publish()}
        onClose={() => setAsking(false)}
      />
      <PrivateMediaDialog files={privateFiles} onConfirm={(ids) => void publish(ids)} onClose={() => setPrivateFiles(null)} />
    </>
  );
}
