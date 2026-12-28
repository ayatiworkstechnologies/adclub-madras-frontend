'use client';

import { useState } from 'react';
import { AdminButton } from '@/components/admin/ui/Button';
import { ConfirmDialog, Dialog } from '@/components/admin/ui/Dialog';
import { SelectField, TextAreaField } from '@/components/admin/ui/Field';
import { formatDateTime } from '@/lib/admin/format';
import { adminErrorMessage } from '@/lib/api/adminError';
import { API_BASE_PATH } from '@/lib/config/api';
import { deleteEnquiry, updateEnquiry } from '@/lib/api/enquiries';
import type { EnquiryItem, EnquiryStatus } from '@/types/admin';
import { JobDecision } from './JobDecision';
import { EnquiryTag, STATUS_OPTIONS } from './status';

const NOTE_MAX = 2000;

interface Props {
  item: EnquiryItem;
  open: boolean;
  canManage: boolean;
  /** May turn a submitted job into a listing, or reject it. */
  canHandleJobs: boolean;
  onClose: () => void;
  /** Something changed on the server; the text says what. */
  onDone: (message: string) => void;
}

/** How the email to staff about an enquiry went. */
function emailAlert(item: EnquiryItem): string {
  const when = item.notify_attempted_at ? formatDateTime(item.notify_attempted_at) : '';
  switch (item.notify_status) {
    case 'sent':
      return `Sent ${when}`;
    case 'failed':
      return `Not sent: ${item.notify_error || 'the mail server did not accept it'}. It is tried again automatically, up to five times.`;
    case 'off':
      return 'Not sent: email is not set up';
    default:
      return 'Sending';
  }
}

/** One enquiry, with its status and an internal note. */
export function EnquiryDetails({ item, open, canManage, canHandleJobs, onClose, onDone }: Props) {
  const [status, setStatus] = useState<EnquiryStatus>(item.status);
  const [note, setNote] = useState(item.note);
  const [busy, setBusy] = useState<'save' | 'delete' | 'draft' | 'reject' | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const changes = { ...(status !== item.status && { status }), ...(note.trim() !== item.note && { note }) };
  const changed = Object.keys(changes).length > 0;

  const run = async (kind: 'save' | 'delete', action: () => Promise<unknown>, message: string, failed: string) => {
    setBusy(kind);
    setError(null);
    try {
      await action();
      setConfirming(false);
      onDone(message);
    } catch (e) {
      setConfirming(false);
      setError(adminErrorMessage(e, failed));
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <Dialog
        open={open}
        title={item.name}
        busy={busy !== null}
        onClose={onClose}
        footer={
          canManage ? (
            <>
              <AdminButton variant="quiet" disabled={busy !== null} onClick={() => setConfirming(true)} className="mr-auto">
                Delete
              </AdminButton>
              <AdminButton disabled={busy !== null} onClick={onClose}>
                Cancel
              </AdminButton>
              <AdminButton
                variant="primary"
                disabled={!changed}
                busy={busy === 'save'}
                busyLabel="Saving…"
                onClick={() => run('save', () => updateEnquiry(item.id, changes), 'Enquiry saved', 'The enquiry was not saved. Try again.')}
              >
                Save
              </AdminButton>
            </>
          ) : (
            <AdminButton onClick={onClose}>Close</AdminButton>
          )
        }
      >
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-2 [overflow-wrap:anywhere] [&_dt]:text-ink/75">
          <dt>{item.source === 'pgda' ? 'Mobile' : 'Phone'}</dt>
          <dd>
            <a href={`tel:${item.mobile}`} className="font-semibold underline underline-offset-4">
              {item.mobile}
            </a>
          </dd>
          <dt>Email</dt>
          <dd>
            <a href={`mailto:${item.email}`} className="font-semibold underline underline-offset-4">
              {item.email}
            </a>
          </dd>
          {item.source === 'pgda' ? (
            <>
              <dt>Profile</dt>
              <dd>{item.profile}</dd>
            </>
          ) : (
            <>
              {item.source === 'job' && (
                <>
                  <dt>Job title</dt>
                  <dd>{item.profile}</dd>
                </>
              )}
              <dt>Company</dt>
              <dd>{item.company || 'Not given'}</dd>
              <dt>{item.source === 'job' ? 'Details' : 'Message'}</dt>
              <dd className="whitespace-pre-line">{item.message}</dd>
              {item.logo_id && (
                <>
                  <dt>Logo</dt>
                  <dd>
                    <a href={`${API_BASE_PATH}/admin/media/${item.logo_id}/files/original`} target="_blank" rel="noopener noreferrer" className="inline-block">
                      {/* eslint-disable-next-line @next/next/no-img-element -- a private file, read with the session */}
                      <img src={`${API_BASE_PATH}/admin/media/${item.logo_id}/files/thumb`} alt={`Logo of ${item.company}`} className="max-h-24 max-w-full border border-ink/25 object-contain" />
                    </a>
                    <span className="block text-base text-ink/75">In the Media Library, private until its job is published.</span>
                  </dd>
                </>
              )}
            </>
          )}
          <dt>Received</dt>
          <dd>
            {formatDateTime(item.created_at)}, from the {{ pgda: 'PGDA', contact: 'Contact', job: 'Careers' }[item.source]} page
          </dd>
          {item.notify_status && (
            <>
              <dt>Email alert</dt>
              <dd>{emailAlert(item)}</dd>
            </>
          )}
          {item.handled_at && (
            <>
              <dt>Last change</dt>
              <dd>
                {formatDateTime(item.handled_at)}
                {item.handled_by && ` by ${item.handled_by}`}
              </dd>
            </>
          )}
          {!canManage && (
            <>
              <dt>Status</dt>
              <dd>
                <EnquiryTag status={item.status} />
              </dd>
              <dt>Note</dt>
              <dd className="whitespace-pre-line">{item.note || 'None'}</dd>
            </>
          )}
        </dl>
        {item.job && <JobDecision item={item} job={item.job} canHandle={canHandleJobs} busy={busy} onBusy={setBusy} onError={setError} onDone={onDone} />}
        {canManage && (
          <div className="mt-5 space-y-4 border-t border-ink/25 pt-5">
            <SelectField label="Status" value={status} options={STATUS_OPTIONS} disabled={busy !== null} onChange={(e) => setStatus(e.target.value as EnquiryStatus)} />
            <TextAreaField label="Note" hint="For the team. The sender never sees it." value={note} maxLength={NOTE_MAX} disabled={busy !== null} onChange={(e) => setNote(e.target.value)} />
          </div>
        )}
        {error && (
          <p role="alert" className="mt-4 font-semibold text-danger">
            {error}
          </p>
        )}
      </Dialog>
      <ConfirmDialog
        open={confirming}
        title="Delete this enquiry?"
        description={`The details of ${item.name} are removed for good. This cannot be undone.`}
        confirmLabel="Delete enquiry"
        busyLabel="Deleting…"
        destructive
        busy={busy === 'delete'}
        onClose={() => setConfirming(false)}
        onConfirm={() => run('delete', () => deleteEnquiry(item.id), 'Enquiry deleted', 'The enquiry was not deleted. Try again.')}
      />
    </>
  );
}
