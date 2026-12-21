'use client';

import { useEffect, useState } from 'react';
import { MediaThumb } from '@/components/admin/media/MediaThumb';
import { AdminButton } from '@/components/admin/ui/Button';
import { Dialog } from '@/components/admin/ui/Dialog';
import { Pager } from '@/components/admin/ui/Pager';
import { LoadingRegion, Skeleton } from '@/components/admin/ui/Skeleton';
import { AdminEmpty, AdminError } from '@/components/admin/ui/States';
import { Tag } from '@/components/admin/ui/Tag';
import { formatDateTime } from '@/lib/admin/format';
import { adminErrorMessage } from '@/lib/api/adminError';
import { getRevision, listRevisions } from '@/lib/api/content';
import { cn } from '@/lib/utils/cn';
import type { ContentData, ContentField, ContentValue, MediaById, RevisionDetail, RevisionPage, SectionDetail } from '@/types/content';

const LOAD_FAILED = 'The CMS server did not respond as expected.';

function Value({ field, value, media }: { field: ContentField; value: ContentValue; media: MediaById }) {
  const blank = <span className="text-ink/60">Empty</span>;
  switch (field.type) {
    case 'toggle':
      return value ? 'Yes' : 'No';
    case 'choice':
      return field.options.find((o) => o.value === value)?.label ?? blank;
    case 'media': {
      if (value === null) return blank;
      const item = media[String(value)];
      if (!item) return <span className="text-danger">This file has been deleted</span>;
      return (
        <span className="flex items-center gap-3">
          <MediaThumb item={item} className="h-12 w-16 shrink-0 border border-ink/25" />
          <span className="min-w-0">{item.title}</span>
        </span>
      );
    }
    case 'media_list': {
      const ids = value as number[];
      if (ids.length === 0) return blank;
      const gone = ids.filter((id) => !media[String(id)]).length;
      return (
        <span className="block">
          <span className="flex flex-wrap gap-1.5">
            {ids.slice(0, 12).map((id) => {
              const item = media[String(id)];
              return item ? <MediaThumb key={id} item={item} className="h-12 w-16 shrink-0 border border-ink/25" /> : null;
            })}
          </span>
          <span className="mt-1 block font-normal">
            {ids.length} {ids.length === 1 ? 'file' : 'files'}
            {gone > 0 && <span className="text-danger">, {gone} since deleted</span>}
          </span>
        </span>
      );
    }
    case 'record':
      return value === '' ? blank : `Record ${String(value)}`;
    case 'items': {
      const rows = value as ContentData[];
      if (rows.length === 0) return blank;
      return (
        <ol className="space-y-3">
          {rows.map((row, i) => (
            <li key={i} className="border-l-4 border-ink/25 pl-3">
              <ReadOnlyFields fields={field.fields} data={row} media={media} />
            </li>
          ))}
        </ol>
      );
    }
    default:
      return value === '' ? blank : <span className="whitespace-pre-line">{String(value)}</span>;
  }
}

function ReadOnlyFields({ fields, data, media }: { fields: ContentField[]; data: ContentData; media: MediaById }) {
  return (
    <dl className="space-y-3">
      {fields.map((f) => (
        <div key={f.name}>
          <dt className="text-base text-ink/75">{f.label}</dt>
          <dd className="font-semibold [overflow-wrap:anywhere]">
            <Value field={f} value={data[f.name]} media={media} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

interface BodyProps {
  section: SectionDetail;
  chosen: number | null;
  onChoose: (number: number) => void;
}

function HistoryBody({ section, chosen, onChoose }: BodyProps) {
  const { page_slug: slug, key } = section;
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [list, setList] = useState<RevisionPage | null>(null);
  const [detail, setDetail] = useState<RevisionDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    listRevisions(slug, key, page, controller.signal).then(
      (found) => {
        if (controller.signal.aborted) return;
        setList(found);
        setError(null);
        // Opens on the newest version, so the history never starts empty.
        if (chosen === null && found.items[0]) onChoose(found.items[0].number);
      },
      (e: unknown) => !controller.signal.aborted && setError(adminErrorMessage(e, LOAD_FAILED)),
    );
    return () => controller.abort();
    // `chosen` only matters for the first answer; reading it again would reload the list on every choice.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, key, page, attempt]);

  useEffect(() => {
    if (chosen === null) return;
    const controller = new AbortController();
    getRevision(slug, key, chosen, controller.signal).then(
      (found) => {
        if (controller.signal.aborted) return;
        setDetail(found);
        setError(null);
      },
      (e: unknown) => !controller.signal.aborted && setError(adminErrorMessage(e, LOAD_FAILED)),
    );
    return () => controller.abort();
  }, [slug, key, chosen, attempt]);

  if (error) {
    return (
      <div className="p-5">
        <AdminError title="The history did not load" description={error} onRetry={() => setAttempt((n) => n + 1)} />
      </div>
    );
  }
  if (!list) {
    return (
      <LoadingRegion label="Loading history" className="space-y-4 p-5">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-2/3" />
      </LoadingRegion>
    );
  }
  if (list.total === 0) return <AdminEmpty title="No history yet" description="Every saved draft is kept here." />;

  return (
    <div className="grid @3xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="min-w-0 border-ink @max-3xl:border-b-2 @3xl:border-r-2">
        <ul aria-label="Saved versions">
          {list.items.map((r) => (
            <li key={r.number} className="border-b border-ink/15 last:border-0">
              <button
                type="button"
                aria-pressed={chosen === r.number}
                onClick={() => onChoose(r.number)}
                className={cn('flex w-full cursor-pointer flex-wrap items-center justify-between gap-x-3 gap-y-1 px-5 py-3 text-left', chosen === r.number ? 'bg-yellow' : 'hover:bg-ivory')}
              >
                <span className="min-w-0">
                  <span className="block font-bold">Version {r.number}</span>
                  <span className="block text-base leading-snug">
                    {formatDateTime(r.created_at)}
                    {r.created_by && ` by ${r.created_by}`}
                    {r.restored_from && `, restored from version ${r.restored_from}`}
                  </span>
                </span>
                <span className="flex flex-wrap gap-1.5">
                  {r.is_published && <Tag tone="positive">Published</Tag>}
                  {r.is_draft && !r.is_published && <Tag>Current draft</Tag>}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <Pager noun={list.total === 1 ? 'version' : 'versions'} page={list.page} pageSize={list.page_size} total={list.total} onChange={setPage} />
      </div>
      <div className="min-w-0 p-5">
        {chosen === null ? (
          <p className="text-ink/75">Choose a version to see what it contained.</p>
        ) : detail?.number !== chosen ? (
          <LoadingRegion label="Loading version" className="space-y-3">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-5 w-4/5" />
            <Skeleton className="h-4 w-1/4" />
            <Skeleton className="h-5 w-2/3" />
          </LoadingRegion>
        ) : (
          <>
            {detail.problems.length > 0 && (
              <p className="mb-4 border-l-4 border-danger pl-3">
                {detail.problems.length === 1 ? 'One value breaks' : `${detail.problems.length} values break`} rules made since this version was saved. Restoring keeps them and marks the fields to fix.
              </p>
            )}
            {chosen === section.revision && <p className="mb-4 text-base text-ink/75">This is the latest saved version.</p>}
            <ReadOnlyFields fields={section.fields} data={detail.data} media={detail.media} />
          </>
        )}
      </div>
    </div>
  );
}

interface Props {
  open: boolean;
  section: SectionDetail;
  canEdit: boolean;
  /** Warns that restoring replaces changes that are not saved. */
  dirty: boolean;
  busy: boolean;
  onClose: () => void;
  onRestore: (number: number) => void;
}

/** Saved versions of a section, and the way back to one. */
export function RevisionHistory({ open, section, canEdit, dirty, busy, onClose, onRestore }: Props) {
  const [chosen, setChosen] = useState<number | null>(null);
  const close = () => {
    setChosen(null);
    onClose();
  };
  return (
    <Dialog
      open={open}
      size="lg"
      padded={false}
      busy={busy}
      title={`History of “${section.label}”`}
      onClose={close}
      footer={
        <>
          <p className="mr-auto min-w-0 basis-60 text-base max-sm:basis-full">
            {dirty ? 'Restoring replaces your unsaved changes. The website does not change.' : 'Restoring makes a new draft. The website does not change until you publish.'}
          </p>
          <AdminButton disabled={busy} onClick={close}>
            Close
          </AdminButton>
          {canEdit && (
            <AdminButton variant="primary" disabled={chosen === null || chosen === section.revision} busy={busy} busyLabel="Restoring…" onClick={() => chosen !== null && onRestore(chosen)}>
              Restore as draft
            </AdminButton>
          )}
        </>
      }
    >
      {open && <HistoryBody section={section} chosen={chosen} onChoose={setChosen} />}
    </Dialog>
  );
}
