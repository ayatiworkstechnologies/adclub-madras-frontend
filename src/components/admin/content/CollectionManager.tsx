'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState, type FormEvent } from 'react';
import { flushSync } from 'react-dom';
import { ArrowDown, ArrowUp, ExternalLink, ListPlus, Plus, Trash2, UserRound } from 'lucide-react';
import { MediaThumb } from '@/components/admin/media/MediaThumb';
import { AdminButton } from '@/components/admin/ui/Button';
import { ConfirmDialog, Dialog } from '@/components/admin/ui/Dialog';
import { TextField } from '@/components/admin/ui/Field';
import { FilterBar } from '@/components/admin/ui/FilterBar';
import { PageHeader } from '@/components/admin/ui/PageHeader';
import { Pager } from '@/components/admin/ui/Pager';
import { Panel } from '@/components/admin/ui/Panel';
import { AdminEmpty } from '@/components/admin/ui/States';
import { useToast } from '@/components/admin/ui/Toaster';
import { adminErrorMessage } from '@/lib/api/adminError';
import { asConflict, asPrivateMedia, asProblems, createRecord, deleteRecord, getCollection, publishOrder, publishPage, reorderRecords } from '@/lib/api/content';
import type { ContentAbilities } from '@/lib/auth/permissions';
import type { MediaItem } from '@/types/admin';
import type { CollectionDetail, RecordSummary } from '@/types/content';
import { PrivateMediaDialog, RefreshNotice } from './PublishNotices';
import { hasUnpublished, PREVIEW_TAB, previewPath, StatusTag } from './status';
import { useOnReturn } from './useOnReturn';

const linkClass = 'font-semibold underline decoration-ink/40 underline-offset-4 hover:decoration-ink';
const iconButton = 'grid size-10 cursor-pointer place-items-center hover:bg-ink/8 disabled:cursor-not-allowed disabled:opacity-35';
const FILTERS = [
  { value: '', label: 'All' },
  { value: 'live', label: 'On the website' },
  { value: 'waiting', label: 'Waiting to be published' },
];
/** Shorter lists fit on a screen or two, and need no search. */
const SEARCH_FROM = 12;
/** Records on one page of a long list. */
const PAGE_SIZE = 25;

type Asking = 'publish' | 'order' | 'add' | { remove: RecordSummary } | null;
type Task = 'publish' | 'order' | 'add' | 'remove' | 'move';

/** The records of one collection: adding, ordering, publishing and deleting. Each opens in the section editor. */
export function CollectionManager({ initial, abilities }: { initial: CollectionDetail; abilities: ContentAbilities }) {
  const notify = useToast();
  const router = useRouter();
  const [collection, setCollection] = useState(initial);
  const [asking, setAsking] = useState<Asking>(null);
  const [task, setTask] = useState<Task | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const [facts, setFacts] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const [title, setTitle] = useState('');
  const [titleError, setTitleError] = useState('');
  /** Records that stopped the others from being published, with what to fix. */
  const [blocked, setBlocked] = useState<{ record: RecordSummary; messages: string[] }[]>([]);
  const [privateFiles, setPrivateFiles] = useState<MediaItem[] | null>(null);
  /** The website did not confirm the last change. */
  const [stale, setStale] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const list = useRef<HTMLOListElement>(null);

  const { page_slug: slug, key: name, item, records, title_field: titleField } = collection;
  const { canEdit, canPublish } = abilities;
  const Item = item.charAt(0).toUpperCase() + item.slice(1);
  const waiting = records.filter((r) => hasUnpublished(r.status));
  const busy = task !== null;
  const withPhotos = records.some((r) => r.photo);

  const filtering = search.trim() !== '' || filter !== '' || Object.values(facts).some(Boolean);
  const words = search.trim().toLocaleLowerCase();
  const matches = records.filter(
    (r) =>
      (!words || `${r.label} ${r.description}`.toLocaleLowerCase().includes(words)) &&
      (filter === '' || (filter === 'live' ? r.published_at !== null : hasUnpublished(r.status))) &&
      Object.entries(facts).every(([id, value]) => !value || r.facts[id] === value),
  );
  const pages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const shown = matches.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  // Moving by one step means nothing while records in between are hidden.
  const stepping = collection.orderable && !filtering && pages === 1;

  const reload = () => getCollection(slug, name).then(setCollection, () => {});
  useOnReturn(() => {
    setBlocked([]);
    void reload();
  });

  const run = async (kind: Task, fallback: string, action: () => Promise<void>) => {
    setTask(kind);
    try {
      await action();
    } catch (e) {
      if (asConflict(e)) {
        await reload();
        notify('error', 'Someone changed this list after you opened it, so nothing was done. The list now shows the latest version.');
      } else {
        notify('error', adminErrorMessage(e, fallback));
      }
    } finally {
      setTask(null);
    }
  };

  const publish = async (makePublic: number[] = []) => {
    setPrivateFiles(null);
    setBlocked([]);
    await run('publish', 'Nothing was published. Try again.', async () => {
      try {
        const live = await publishPage(slug, Object.fromEntries(waiting.map((r) => [r.key, r.version])), makePublic);
        setStale(live.site_refreshed === false);
        notify('success', waiting.length === 1 ? `“${waiting[0].label}” published` : `${waiting.length} records published`);
        await reload();
      } catch (e) {
        const problems = asProblems(e);
        const files = asPrivateMedia(e);
        if (files) setPrivateFiles(files);
        else if (problems) {
          setBlocked(
            waiting.map((record) => ({ record, messages: [...new Set(problems.filter((p) => p.path[0] === record.key).map((p) => p.message))] })).filter((b) => b.messages.length > 0),
          );
        } else throw e;
      }
    });
    setAsking(null);
  };

  const sendOrder = async () => {
    await run('order', 'The order was not published. Try again.', async () => {
      const live = await publishOrder(slug, name, records.map((r) => r.key));
      setCollection(live);
      setStale(live.site_refreshed === false);
      notify('success', 'Order published');
    });
    setAsking(null);
  };

  const move = (record: RecordSummary, to: number, control: string) => {
    if (busy) return;
    const seen = records.map((r) => r.key);
    const rest = records.filter((r) => r.key !== record.key);
    const next = [...rest.slice(0, to), record, ...rest.slice(to)];
    // Shown at once, and put back if the server refuses.
    flushSync(() => setCollection({ ...collection, records: next }));
    // Moving a row in the page drops its focus. At either end an arrow turns off, so its pair takes over.
    const row = list.current?.querySelector(`[data-record="${CSS.escape(record.key)}"]`);
    (row?.querySelector<HTMLElement>(`[data-control="${control}"]:enabled`) ?? row?.querySelector<HTMLElement>('[data-control]:enabled'))?.focus();
    setAnnouncement(`${record.label} is now number ${to + 1} of ${records.length}`);
    void run('move', 'The order was not saved. Try again.', async () => {
      try {
        setCollection(await reorderRecords(slug, name, seen, next.map((r) => r.key)));
      } catch (e) {
        setCollection(collection);
        throw e;
      }
    });
  };

  const add = async (event: FormEvent) => {
    event.preventDefault();
    const value = title.trim();
    if (!value) return setTitleError('Fill this in first');
    await run('add', `The ${item} was not added. Try again.`, async () => {
      try {
        const record = await createRecord(slug, name, { [titleField.name]: value });
        setAsking(null);
        router.push(`/admin/pages/${slug}/${record.key}`);
      } catch (e) {
        const problems = asProblems(e);
        if (!problems) throw e;
        setTitleError(problems[0]?.message ?? 'Check this field');
      }
    });
  };

  const removing = asking && typeof asking === 'object' ? asking.remove : null;
  const remove = async (record: RecordSummary) => {
    await run('remove', `The ${item} was not deleted. Try again.`, async () => {
      await deleteRecord(slug, record.key, record.version);
      notify('success', `“${record.label}” deleted`);
      await reload();
    });
    setAsking(null);
  };

  const openAdd = () => {
    setTitle('');
    setTitleError('');
    setAsking('add');
  };
  const addButton = canEdit && (
    <AdminButton onClick={openAdd}>
      <Plus aria-hidden size={18} />
      Add {item}
    </AdminButton>
  );

  return (
    <>
      <PageHeader
        title={collection.label}
        description={
          <>
            <Link href={`/admin/pages/${slug}`} className={`${linkClass} text-ink`}>
              {collection.page_title}
            </Link>
            : {collection.description}
          </>
        }
        actions={
          <>
            <a href={previewPath(slug)} target={PREVIEW_TAB} className="inline-flex min-h-11 items-center gap-2 border-2 border-ink bg-white px-4 text-body font-semibold transition-colors hover:bg-ink hover:text-ivory">
              Preview drafts
              <ExternalLink aria-hidden size={16} />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
            {addButton}
            {canPublish && (
              <AdminButton variant="primary" disabled={waiting.length === 0 || busy} onClick={() => setAsking('publish')}>
                {waiting.length > 0 ? `Publish ${waiting.length} ${waiting.length === 1 ? 'change' : 'changes'}` : 'Nothing to publish'}
              </AdminButton>
            )}
          </>
        }
      />

      {stale && <RefreshNotice slug={slug} onDone={() => setStale(false)} />}

      {blocked.length > 0 && (
        <div role="alert" className="mb-6 border-2 border-danger bg-white p-5">
          <p className="text-lg font-bold text-danger">Nothing was published</p>
          <p className="mt-1">Finish these first, or delete them. Then publish again.</p>
          <ul className="mt-2 list-disc pl-5">
            {blocked.map(({ record, messages }) => (
              <li key={record.key}>
                <Link href={`/admin/pages/${slug}/${record.key}`} className={linkClass}>
                  {record.label}
                </Link>
                : {messages.join('. ')}
              </li>
            ))}
          </ul>
        </div>
      )}

      {!collection.section_published && collection.published > 0 && (
        <div className="mb-6 border-2 border-ink bg-white p-5">
          <p className="text-lg font-bold">Visitors do not see this list</p>
          <p className="mt-1 max-w-[65ch]">
            It belongs to the section “{collection.section_label}”, which is not on the website. Publish that section on{' '}
            <Link href={`/admin/pages/${slug}`} className={linkClass}>
              the page’s overview
            </Link>{' '}
            to show it.
          </p>
        </div>
      )}

      {collection.order_changed && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-2 border-ink bg-yellow/35 p-5">
          <div>
            <p className="text-lg font-bold">This order is not on the website yet</p>
            <p className="mt-1 max-w-[65ch]">Visitors still see the old order. {!canPublish && 'A publisher puts the new one on the website.'}</p>
          </div>
          {canPublish && (
            <AdminButton disabled={busy} onClick={() => setAsking('order')}>
              Publish order
            </AdminButton>
          )}
        </div>
      )}

      <Panel title={`${collection.total} ${collection.total === 1 ? 'record' : 'records'}`} description={`${collection.published} on the website`} padded={false}>
        {records.length >= SEARCH_FROM && (
          <FilterBar
            searchLabel={`Search ${collection.label.toLowerCase()}`}
            search={search}
            onSearch={(value) => {
              setSearch(value);
              setPage(1);
            }}
            filters={[
              { id: 'status', label: 'Show', value: filter, options: FILTERS },
              ...collection.filters.map((f) => ({ id: f.id, label: f.label, value: facts[f.id] ?? '', options: [{ value: '', label: 'All' }, ...f.options] })),
            ]}
            onFilter={(id, value) => {
              if (id === 'status') setFilter(value);
              else setFacts((now) => ({ ...now, [id]: value }));
              setPage(1);
            }}
            onClear={() => {
              setSearch('');
              setFilter('');
              setFacts({});
              setPage(1);
            }}
          />
        )}
        {records.length === 0 ? (
          <AdminEmpty
            icon={<ListPlus aria-hidden size={32} strokeWidth={1.5} />}
            title={`No ${item} yet`}
            description={canEdit ? 'Add the first one. It stays a draft until it is published.' : 'An editor can add the first one.'}
            action={addButton}
          />
        ) : matches.length === 0 ? (
          <AdminEmpty title="Nothing matches" description="Try another word, or clear the filters." />
        ) : (
          <ol ref={list} className="@container">
            {shown.map((record) => {
              const position = records.indexOf(record);
              const live = record.published_at !== null;
              return (
                <li
                  key={record.key}
                  data-record={record.key}
                  className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-ink/15 px-4 py-3 transition-colors last:border-0 hover:bg-ivory sm:px-5 @3xl:flex-nowrap"
                >
                  <div className="flex shrink-0 items-center gap-4">
                    {!collection.orderable ? null : canEdit ? (
                      <select
                        data-control="position"
                        aria-label={`Position of ${record.label}`}
                        value={position}
                        onChange={(e) => move(record, Number(e.target.value), 'position')}
                        className="h-10 w-16 cursor-pointer border-2 border-ink/35 bg-white px-1 text-center font-semibold tabular-nums hover:border-ink"
                      >
                        {records.map((r, i) => (
                          <option key={r.key} value={i}>
                            {i + 1}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="w-8 text-center font-semibold tabular-nums">{position + 1}</span>
                    )}
                    {withPhotos &&
                      (record.photo ? (
                        <MediaThumb item={record.photo} className="h-14 w-20 shrink-0 border border-ink/25 @max-md:hidden" />
                      ) : (
                        <span className="grid h-14 w-20 shrink-0 place-items-center border border-ink/25 bg-ivory text-ink/60 @max-md:hidden">
                          <UserRound aria-hidden size={24} strokeWidth={1.5} />
                        </span>
                      ))}
                  </div>
                  <div className="min-w-0 flex-1 basis-[calc(100%-6rem)] @3xl:basis-0">
                    <Link href={`/admin/pages/${slug}/${record.key}`} className={`${linkClass} [overflow-wrap:anywhere]`}>
                      {record.label}
                    </Link>
                    {record.description && <p className="line-clamp-2 text-base text-ink/75 [overflow-wrap:anywhere]">{record.description}</p>}
                  </div>
                  <div className="shrink-0 @3xl:w-48">
                    <StatusTag status={record.status} />
                  </div>
                  {canEdit && (
                    <div className="ml-auto flex shrink-0">
                      {stepping && (
                        <>
                          <button type="button" data-control="up" aria-label={`Move ${record.label} up`} disabled={position === 0} onClick={() => move(record, position - 1, 'up')} className={iconButton}>
                            <ArrowUp aria-hidden size={18} />
                          </button>
                          <button type="button" data-control="down" aria-label={`Move ${record.label} down`} disabled={position === records.length - 1} onClick={() => move(record, position + 1, 'down')} className={iconButton}>
                            <ArrowDown aria-hidden size={18} />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        aria-label={live ? `${record.label} is on the website. Unpublish it before deleting it` : `Delete ${record.label}`}
                        title={live ? 'Unpublish it first, then delete it' : undefined}
                        disabled={live || busy}
                        onClick={() => setAsking({ remove: record })}
                        className={iconButton}
                      >
                        <Trash2 aria-hidden size={18} />
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        )}
        {records.length > PAGE_SIZE && (
          <Pager
            noun={collection.label.toLowerCase()}
            page={current}
            pageSize={PAGE_SIZE}
            total={matches.length}
            onChange={(next) => {
              setPage(next);
              list.current?.scrollIntoView({ block: 'start' });
            }}
          />
        )}
      </Panel>
      <p role="status" className="sr-only">
        {announcement}
      </p>

      <Dialog
        open={asking === 'add'}
        title={`Add ${item}`}
        busy={task === 'add'}
        onClose={() => setAsking(null)}
        footer={
          <>
            <AdminButton disabled={busy} onClick={() => setAsking(null)}>
              Cancel
            </AdminButton>
            <AdminButton type="submit" form="add-record" variant="primary" busy={task === 'add'} busyLabel="Adding…">
              Add and continue
            </AdminButton>
          </>
        }
      >
        <form id="add-record" onSubmit={add} noValidate>
          <TextField
            label={titleField.label}
            hint={titleField.hint || undefined}
            required
            maxLength={titleField.max}
            autoComplete="off"
            value={title}
            error={titleError || undefined}
            onChange={(e) => {
              setTitle(e.target.value);
              setTitleError('');
            }}
          />
          <p className="mt-4 text-base text-ink/75">{Item} details come next. Nothing shows on the website until it is published.</p>
        </form>
      </Dialog>
      <ConfirmDialog
        open={asking === 'publish'}
        title={waiting.length === 1 ? `Publish “${waiting[0].label}”?` : `Publish ${waiting.length} changes?`}
        description={`These go on the website together: ${waiting.slice(0, 8).map((r) => r.label).join(', ')}${waiting.length > 8 ? ` and ${waiting.length - 8} more` : ''}.`}
        confirmLabel="Publish"
        busyLabel="Publishing…"
        busy={task === 'publish'}
        onConfirm={() => void publish()}
        onClose={() => setAsking(null)}
      />
      <ConfirmDialog
        open={asking === 'order'}
        title="Publish this order?"
        description="Visitors see the published records in this order. Drafts stay unpublished."
        confirmLabel="Publish order"
        busyLabel="Publishing…"
        busy={task === 'order'}
        onConfirm={() => void sendOrder()}
        onClose={() => setAsking(null)}
      />
      <ConfirmDialog
        open={removing !== null}
        title={`Delete “${removing?.label ?? ''}”?`}
        description="The record and its history are removed from the CMS. This cannot be undone. Its pictures stay in the Media Library."
        confirmLabel="Delete"
        busyLabel="Deleting…"
        destructive
        busy={task === 'remove'}
        onConfirm={() => removing && void remove(removing)}
        onClose={() => setAsking(null)}
      />
      <PrivateMediaDialog files={privateFiles} onConfirm={(ids) => void publish(ids)} onClose={() => setPrivateFiles(null)} />
    </>
  );
}
