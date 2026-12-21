'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { AdminButton, AdminLinkButton } from '@/components/admin/ui/Button';
import { ConfirmDialog } from '@/components/admin/ui/Dialog';
import { adminErrorMessage } from '@/lib/api/adminError';
import { createJobDraft, rejectJob } from '@/lib/api/enquiries';
import type { EnquiryItem, JobState } from '@/types/admin';
import { JobTag } from './status';

type Busy = 'save' | 'delete' | 'draft' | 'reject' | null;

interface Props {
  item: EnquiryItem;
  job: NonNullable<EnquiryItem['job']>;
  canHandle: boolean;
  busy: Busy;
  onBusy: (busy: Busy) => void;
  onError: (message: string | null) => void;
  /** Something changed on the server; the text says what. */
  onDone: (message: string) => void;
}

const MEANING: Record<JobState, string> = {
  waiting: 'Nobody has decided on this job yet. A draft is filled in from the details above; it goes live only when a publisher publishes it.',
  draft: 'A draft listing was made from this job. Publishing it approves the job.',
  published: 'This job was approved and its listing is published.',
  rejected: 'This job was rejected. You can still make a draft from it.',
};

export const listingPath = (key: string) => `/admin/pages/careers/${key}`;

/** What to do with a submitted job: make a listing from it, or turn it down. */
export function JobDecision({ item, job, canHandle, busy, onBusy, onError, onDone }: Props) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const spam = item.status === 'spam';

  const create = async () => {
    onBusy('draft');
    onError(null);
    try {
      const { key, check } = await createJobDraft(item.id);
      onDone(check.length > 0 ? `Job draft created. Check: ${check.join(', ')}. The text did not fit a listing.` : 'Job draft created');
      router.push(listingPath(key));
    } catch (e) {
      onError(adminErrorMessage(e, 'The job draft was not created. Try again.'));
    } finally {
      onBusy(null);
    }
  };

  const reject = async () => {
    onBusy('reject');
    onError(null);
    try {
      await rejectJob(item.id);
      setConfirming(false);
      onDone('Job rejected');
    } catch (e) {
      setConfirming(false);
      onError(adminErrorMessage(e, 'The job was not rejected. Try again.'));
    } finally {
      onBusy(null);
    }
  };

  return (
    <section aria-label="Job listing" className="mt-5 border-t border-ink/25 pt-5">
      <p>{spam ? null : <JobTag state={job.state} />}</p>
      <p className="mt-2">{spam ? 'Marked as spam, so no listing can be made from it. Change its status first.' : MEANING[job.state]}</p>
      {!spam && (
        <div className="mt-4 flex flex-wrap gap-3 empty:hidden">
          {job.key && (
            <AdminLinkButton href={listingPath(job.key)} variant="primary">
              {job.state === 'published' ? 'Open job listing' : 'Open job draft'}
            </AdminLinkButton>
          )}
          {canHandle && !job.key && (
            <AdminButton variant="primary" disabled={busy !== null} busy={busy === 'draft'} busyLabel="Creating…" onClick={create}>
              Create job draft
            </AdminButton>
          )}
          {canHandle && (job.state === 'waiting' || job.state === 'draft') && (
            <AdminButton disabled={busy !== null} onClick={() => setConfirming(true)}>
              Reject job
            </AdminButton>
          )}
        </div>
      )}
      <ConfirmDialog
        open={confirming}
        title="Reject this job?"
        description={`“${item.profile}” from ${item.company} will not be listed.${job.key ? ' The draft made from it is deleted.' : ''} The sender is not told.`}
        confirmLabel="Reject job"
        busyLabel="Rejecting…"
        destructive
        busy={busy === 'reject'}
        onClose={() => setConfirming(false)}
        onConfirm={reject}
      />
    </section>
  );
}
