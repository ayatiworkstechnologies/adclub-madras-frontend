'use client';

import { useState } from 'react';
import { AdminButton } from '@/components/admin/ui/Button';
import { ConfirmDialog, Dialog } from '@/components/admin/ui/Dialog';
import { SelectField, TextAreaField } from '@/components/admin/ui/Field';
import { formatDateTime } from '@/lib/admin/format';
import { adminErrorMessage } from '@/lib/api/adminError';
import { deleteEnquiry, updateEnquiry } from '@/lib/api/enquiries';
import type { EnquiryItem, EnquiryStatus } from '@/types/admin';
import { EnquiryTag, STATUS_OPTIONS } from './status';

const NOTE_MAX = 2000;

interface Props {
  item: EnquiryItem;
  open: boolean;
  canManage: boolean;
  onClose: () => void;
  /** Something changed on the server; the text says what. */
  onDone: (message: string) => void;
}

/** One enquiry, with its status and an internal note. */
export function EnquiryDetails({ item, open, canManage, onClose, onDone }: Props) {
  const [status, setStatus] = useState<EnquiryStatus>(item.status);
  const [note, setNote] = useState(item.note);
  const [busy, setBusy] = useState<'save' | 'delete' | null>(null);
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
              <dt>Company</dt>
              <dd>{item.company || 'Not given'}</dd>
              <dt>Message</dt>
              <dd className="whitespace-pre-line">{item.message}</dd>
            </>
          )}
          <dt>Received</dt>
          <dd>
            {formatDateTime(item.created_at)}, from the {item.source === 'pgda' ? 'PGDA' : 'Contact'} page
          </dd>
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
