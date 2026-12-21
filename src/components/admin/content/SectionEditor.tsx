'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { AdminButton } from '@/components/admin/ui/Button';
import { ConfirmDialog } from '@/components/admin/ui/Dialog';
import { PageHeader } from '@/components/admin/ui/PageHeader';
import { Panel } from '@/components/admin/ui/Panel';
import { useToast } from '@/components/admin/ui/Toaster';
import { formatDateTime } from '@/lib/admin/format';
import { adminErrorMessage } from '@/lib/api/adminError';
import { asConflict, asPrivateMedia, asProblems, deleteRecord, getSection, publishSection, restoreRevision, saveDraft, unpublishSection, type ContentConflict } from '@/lib/api/content';
import type { ContentAbilities } from '@/lib/auth/permissions';
import type { MediaItem } from '@/types/admin';
import type { ContentData, ContentValue, SectionDetail } from '@/types/content';
import { ContentFields, type FieldPath } from './ContentFields';
import { PrivateMediaDialog, RefreshNotice } from './PublishNotices';
import { RevisionHistory } from './RevisionHistory';
import { hasUnpublished, PREVIEW_TAB, previewPath, stateLine, StatusTag } from './status';
import { useOnReturn } from './useOnReturn';
import { useUnsavedGuard } from './useUnsavedGuard';

type Task = 'save' | 'publish' | 'unpublish' | 'restore' | 'load' | 'delete';

/** A copy of `data` with the value at `path` replaced. */
function setIn(data: ContentData, [name, index, ...rest]: FieldPath, value: ContentValue): ContentData {
  if (index === undefined) return { ...data, [name]: value };
  const rows = data[name] as ContentData[];
  return { ...data, [name]: rows.map((row, i) => (i === index ? setIn(row, rest, value) : row)) };
}

const moment = (at: string | null, by: string | null) => at && `${formatDateTime(at)}${by ? ` by ${by}` : ''}`;

/**
 * Edits one section of a page, or one record of a collection: draft, preview, publish, history. Works for any, because the backend describes the fields.
 */
/** Saved values that break rules made since they were saved, as field errors. */
const problemsByPath = (detail: SectionDetail) => Object.fromEntries(detail.problems.map((p) => [p.path.join('.'), p.message]));

export function SectionEditor({ initial, abilities }: { initial: SectionDetail; abilities: ContentAbilities }) {
  const notify = useToast();
  const router = useRouter();
  const [section, setSection] = useState(initial);
  const [values, setValues] = useState(initial.data);
  const [media, setMedia] = useState(initial.media);
  const [errors, setErrors] = useState<Record<string, string>>(() => problemsByPath(initial));
  const [conflict, setConflict] = useState<ContentConflict | null>(null);
  const [task, setTask] = useState<Task | null>(null);
  const [asking, setAsking] = useState<'publish' | 'unpublish' | 'delete' | null>(null);
  const [history, setHistory] = useState(false);
  /** Private files to agree on before publishing. */
  const [privateFiles, setPrivateFiles] = useState<MediaItem[] | null>(null);
  /** The website did not confirm the last change. */
  const [stale, setStale] = useState(false);
  // Changes when the content is replaced from outside, so list rows start fresh.
  const [formKey, setFormKey] = useState(0);
  const form = useRef<HTMLDivElement>(null);

  // Counts rejected saves. The effect runs once the messages are on screen.
  const [rejected, setRejected] = useState(0);
  useEffect(() => {
    if (!rejected) return;
    const first = form.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-field-error]');
    first?.focus({ preventScroll: true });
    first?.scrollIntoView({ block: 'center' });
  }, [rejected]);

  const { page_slug: slug, key, collection } = section;
  const noun = collection ? 'record' : 'section';
  const { canEdit, canPublish } = abilities;
  const dirty = JSON.stringify(values) !== JSON.stringify(section.data);
  const problemCount = Object.keys(errors).length;
  const guard = useUnsavedGuard(dirty);

  const change = (path: FieldPath, value: ContentValue) => {
    setValues((data) => setIn(data, path, value));
    const changed = path.join('.');
    setErrors((all) => Object.fromEntries(Object.entries(all).filter(([p]) => p !== changed && !p.startsWith(`${changed}.`))));
  };

  /** Shows content that did not come from this form. */
  const replace = (next: SectionDetail) => {
    setSection(next);
    setValues(next.data);
    setMedia(next.media);
    setErrors(problemsByPath(next));
    setConflict(null);
    setFormKey((n) => n + 1);
  };

  const run = async <T,>(kind: Task, fallback: string, action: () => Promise<T>): Promise<T | null> => {
    setTask(kind);
    try {
      return await action();
    } catch (e) {
      const clash = asConflict(e);
      const problems = asProblems(e);
      const files = asPrivateMedia(e);
      if (clash) {
        setConflict(clash);
        window.scrollTo({ top: 0 });
      } else if (files) {
        setPrivateFiles(files);
      } else if (problems) {
        setErrors(Object.fromEntries(problems.map((p) => [p.path.join('.'), p.message])));
        setRejected((n) => n + 1);
      } else {
        notify('error', adminErrorMessage(e, fallback));
      }
      return null;
    } finally {
      setTask(null);
    }
  };

  const store = async () => {
    const sent = values;
    const saved = await saveDraft(slug, key, section.version, sent);
    setSection(saved);
    setMedia((known) => ({ ...known, ...saved.media }));
    // Keeps anything typed while the save was on its way.
    setValues((now) => (now === sent ? saved.data : now));
    setErrors({});
    return saved;
  };

  const save = async () => {
    if (await run('save', 'The draft was not saved. Try again.', store)) notify('success', 'Draft saved');
  };

  const preview = async () => {
    // Opened before saving, or the browser treats it as an unwanted pop-up.
    const tab = window.open('', PREVIEW_TAB);
    if (dirty && !(await run('save', 'The draft was not saved, so there is no preview. Try again.', store))) {
      tab?.close();
      return;
    }
    if (tab) tab.location.href = previewPath(slug);
    else notify('error', 'The browser blocked the preview tab. Allow pop-ups for this site.');
  };

  const publish = async (makePublic: number[] = []) => {
    setAsking(null);
    setPrivateFiles(null);
    const live = await run('publish', `The ${noun} was not published. Try again.`, async () => {
      const saved = dirty ? await store() : section;
      return publishSection(slug, key, saved.version, makePublic);
    });
    if (!live) return;
    setSection(live);
    setStale(live.site_refreshed === false);
    setMedia((known) => ({ ...known, ...live.media }));
    setErrors({});
    notify('success', `“${live.label}” published`);
  };

  const unpublish = async () => {
    const off = await run('unpublish', `The ${noun} was not unpublished. Try again.`, () => unpublishSection(slug, key, section.version));
    setAsking(null);
    if (!off) return;
    setSection(off);
    setStale(off.site_refreshed === false);
    notify('success', `“${off.label}” taken off the website`);
  };

  const remove = async () => {
    const done = await run('delete', 'The record was not deleted. Try again.', async () => {
      await deleteRecord(slug, key, section.version);
      return true;
    });
    setAsking(null);
    if (!done) return;
    // Typed changes go with the record, so leaving does not ask about them.
    setValues(section.data);
    notify('success', `“${section.label}” deleted`);
    router.replace(`/admin/pages/${slug}/${collection?.key}`);
  };

  const restore = async (number: number) => {
    const restored = await run('restore', 'The version was not restored. Try again.', () => restoreRevision(slug, key, number, section.version));
    setHistory(false);
    if (!restored) return;
    replace(restored);
    const gone = restored.missing_media;
    notify('success', `Version ${number} restored as a draft${gone ? `. ${gone === 1 ? 'One file it used has' : `${gone} files it used have`} been deleted, so choose again` : ''}`);
  };

  const loadLatest = () => run('load', 'The latest version did not load. Try again.', () => getSection(slug, key));
  const takeTheirs = async () => {
    const latest = await loadLatest();
    if (latest) replace(latest);
  };
  const keepMine = async () => {
    const latest = await loadLatest();
    if (!latest) return;
    setSection(latest);
    setMedia((known) => ({ ...known, ...latest.media }));
    setConflict(null);
  };

  // Leaving was confirmed, so whatever was typed before is not brought back.
  useOnReturn(() => void takeTheirs());

  const busy = task !== null;
  const canPublishNow = dirty || hasUnpublished(section.status);

  return (
    <>
      <PageHeader title={section.label} 
        description={
          <>
            <Link href={`/admin/pages/${slug}`} className="font-semibold text-ink underline decoration-ink/40 underline-offset-4 hover:decoration-ink">
              {section.page_title}
            </Link>
            {collection ? (
              <>
                {' / '}
                <Link href={`/admin/pages/${slug}/${collection.key}`} className="font-semibold text-ink underline decoration-ink/40 underline-offset-4 hover:decoration-ink">
                  {collection.label}
                </Link>
              </>
            ) : (
              `: ${section.description.charAt(0).toLowerCase()}${section.description.slice(1)}.`
            )}
          </>
        }
      />

      {conflict && (
        <div role="alert" className="mb-6 border-2 border-danger bg-white p-5">
          <p className="text-lg font-bold text-danger">Someone else changed this {noun}</p>
          <p className="mt-1 max-w-[65ch]">
            {conflict.updated_by ?? 'Another person'} changed it{conflict.updated_at && ` on ${formatDateTime(conflict.updated_at)}`}, after you opened it.{' '}
            {dirty ? 'Your changes are still here, but not saved. If you keep them, saving replaces the other version, which stays in the history.' : 'Load the latest version to continue.'}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <AdminButton variant={dirty ? 'secondary' : 'primary'} busy={task === 'load'} busyLabel="Loading…" onClick={takeTheirs}>
              {dirty ? 'Load the latest, discard mine' : 'Load the latest version'}
            </AdminButton>
            {dirty && (
              <AdminButton disabled={busy} onClick={keepMine}>
                Keep my changes
              </AdminButton>
            )}
          </div>
        </div>
      )}

      {section.problems.length > 0 && (
        <div role="alert" className="mb-6 border-2 border-danger bg-white px-4 py-3 sm:px-5">
          <p className="font-bold">Some saved values no longer fit the rules for this {noun}.</p>
          <p>They are kept as they were. Fix the marked fields, then save. Nothing changes on the website until you publish.</p>
        </div>
      )}

      {stale && <RefreshNotice slug={slug} onDone={() => setStale(false)} />}

      {/* Stays in reach below the header on long forms. */}
      <div className="sticky top-16 z-20 mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-2 border-ink bg-white px-4 py-2.5 sm:px-5 lg:top-[4.5rem]">
        <div className="mr-auto flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
          <StatusTag status={section.status} />
          <p role="status" className="font-semibold">
            {task === 'save' ? 'Saving…' : problemCount > 0 ? <span className="text-danger">{problemCount === 1 ? '1 field needs' : `${problemCount} fields need`} attention</span> : stateLine(section.status, dirty, canPublish)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <AdminButton size="sm" variant="quiet" disabled={busy || conflict !== null || (!section.revision && !dirty)} onClick={preview}>
            {dirty ? 'Save and preview' : 'Preview'}
          </AdminButton>
          {canEdit && (
            <AdminButton size="sm" variant={canPublish ? 'secondary' : 'primary'} disabled={!dirty || busy || conflict !== null} onClick={save}>
              Save draft
            </AdminButton>
          )}
          {canPublish && (
            <AdminButton size="sm" variant="primary" disabled={!canPublishNow || busy || conflict !== null} busy={task === 'publish'} busyLabel="Publishing…" onClick={() => setAsking('publish')}>
              {dirty ? 'Save and publish' : 'Publish'}
            </AdminButton>
          )}
        </div>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem] xl:gap-8">
        <Panel title="Content">
          <div ref={form} className="max-w-4xl">
            <fieldset disabled={!canEdit} className="min-w-0">
              <legend className="sr-only">{section.label}</legend>
              <ContentFields
                key={formKey}
                fields={section.fields}
                data={values}
                context={{ errors, media, abilities, onChange: change, onPick: (item) => setMedia((known) => ({ ...known, [item.id]: item })) }}
              />
            </fieldset>
          </div>
        </Panel>

        <Panel title="Publishing">
          <dl className="space-y-3">
            <div>
              <dt className="text-base text-ink/75">On the website</dt>
              <dd className="font-semibold">{section.published_at ? `Since ${moment(section.published_at, section.published_by)}` : 'Not published'}</dd>
            </div>
            <div>
              <dt className="text-base text-ink/75">Draft last saved</dt>
              <dd className="font-semibold">{moment(section.updated_at, section.updated_by) ?? 'Never'}</dd>
            </div>
          </dl>
          {!canPublish && <p className="mt-4 text-base text-ink/75">A publisher puts saved drafts on the website.</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            <AdminButton size="sm" disabled={!section.revision} onClick={() => setHistory(true)}>
              History
            </AdminButton>
            {canPublish && section.published_at && (
              <AdminButton size="sm" disabled={busy || conflict !== null} onClick={() => setAsking('unpublish')}>
                Unpublish
              </AdminButton>
            )}
            {collection && canEdit && !section.published_at && (
              <AdminButton size="sm" disabled={busy || conflict !== null} onClick={() => setAsking('delete')}>
                Delete
              </AdminButton>
            )}
          </div>
        </Panel>
      </div>

      <RevisionHistory open={history} section={section} canEdit={canEdit} dirty={dirty} busy={task === 'restore'} onClose={() => setHistory(false)} onRestore={restore} />
      <ConfirmDialog
        open={asking === 'publish'}
        title={`Publish “${section.label}”?`}
        description={section.published_at ? 'This replaces what is on the website now.' : `This puts the ${noun} on the website.`}
        confirmLabel="Publish"
        busyLabel="Publishing…"
        onConfirm={() => void publish()}
        onClose={() => setAsking(null)}
      />
      <ConfirmDialog
        open={asking === 'unpublish'}
        title={`Take “${section.label}” off the website?`}
        description={`Visitors no longer see this ${noun}. Your draft and its history stay here.`}
        confirmLabel="Unpublish"
        busyLabel="Unpublishing…"
        destructive
        busy={task === 'unpublish'}
        onConfirm={unpublish}
        onClose={() => setAsking(null)}
      />
      <ConfirmDialog
        open={asking === 'delete'}
        title={`Delete “${section.label}”?`}
        description="The record and its history are removed from the CMS. This cannot be undone. Its pictures stay in the Media Library."
        confirmLabel="Delete"
        busyLabel="Deleting…"
        destructive
        busy={task === 'delete'}
        onConfirm={remove}
        onClose={() => setAsking(null)}
      />
      <PrivateMediaDialog files={privateFiles} onConfirm={(ids) => void publish(ids)} onClose={() => setPrivateFiles(null)} />
      {guard}
    </>
  );
}
