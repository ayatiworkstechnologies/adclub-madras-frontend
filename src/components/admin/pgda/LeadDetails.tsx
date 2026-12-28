'use client';

import { useEffect, useState } from 'react';
import { AdminButton } from '@/components/admin/ui/Button';
import { Dialog } from '@/components/admin/ui/Dialog';
import { SelectField, TextAreaField, TextField } from '@/components/admin/ui/Field';
import { Skeleton } from '@/components/admin/ui/Skeleton';
import { formatDateTime } from '@/lib/admin/format';
import { adminErrorMessage } from '@/lib/api/adminError';
import { addLeadNote, getLead, updateLead } from '@/lib/api/pgda';
import type { LeadDetail, LeadStatus, StaffMember } from '@/types/admin';
import { campaignLabel, formatDay, isDirect, LEAD_STATUS_OPTIONS, LeadTag, sourceLabel } from './leads';

const NOTE_MAX = 2000;

interface Props {
  id: number;
  /** Shown as the title while the lead loads. */
  name: string;
  open: boolean;
  canManage: boolean;
  /** People who can be given the lead. */
  staff: StaffMember[];
  onClose: () => void;
  /** Something was saved; the text says what. */
  onChanged: (message: string) => void;
}

const EMAIL_ALERT: Record<string, string> = { sent: 'Sent', failed: 'Not sent yet: it is tried again automatically', off: 'Not sent: email is not set up', pending: 'Sending', sending: 'Sending' };

/** One lead: contact details, campaign, where it stands, and the follow-up notes. */
export function LeadDetails({ id, name, open, canManage, staff, onClose, onChanged }: Props) {
  const [lead, setLead] = useState<LeadDetail | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [status, setStatus] = useState<LeadStatus>('new');
  const [owner, setOwner] = useState('');
  const [followUp, setFollowUp] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState<'save' | 'note' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const show = (found: LeadDetail) => {
    setLead(found);
    setStatus(found.lead_status);
    setOwner(found.assigned_to ? String(found.assigned_to.id) : '');
    setFollowUp(found.follow_up_on ?? '');
  };

  useEffect(() => {
    const controller = new AbortController();
    getLead(id, controller.signal)
      .then(show)
      .catch((e: unknown) => !controller.signal.aborted && setLoadError(adminErrorMessage(e, 'The lead did not load. Close this and try again.')));
    return () => controller.abort();
  }, [id]);

  const changes = lead
    ? {
        ...(status !== lead.lead_status && { lead_status: status }),
        ...(owner !== (lead.assigned_to ? String(lead.assigned_to.id) : '') && { assigned_to: owner ? Number(owner) : null }),
        ...(followUp !== (lead.follow_up_on ?? '') && { follow_up_on: followUp || null }),
      }
    : {};
  const changed = Object.keys(changes).length > 0;

  const run = async (kind: 'save' | 'note', action: () => Promise<LeadDetail>, message: string, failed: string) => {
    setBusy(kind);
    setError(null);
    try {
      show(await action());
      if (kind === 'note') setNote('');
      onChanged(message);
    } catch (e) {
      setError(adminErrorMessage(e, failed));
    } finally {
      setBusy(null);
    }
  };

  // The assignee may since have lost access; keep their name in the list so the field is honest.
  const people = lead?.assigned_to && !staff.some((s) => s.id === lead.assigned_to?.id) ? [...staff, lead.assigned_to] : staff;

  return (
    <Dialog
      open={open}
      title={lead?.name ?? name}
      busy={busy !== null}
      onClose={onClose}
      size="lg"
      footer={
        canManage && lead ? (
          <>
            <AdminButton disabled={busy !== null} onClick={onClose}>
              Close
            </AdminButton>
            <AdminButton
              variant="primary"
              disabled={!changed}
              busy={busy === 'save'}
              busyLabel="Saving…"
              onClick={() => run('save', () => updateLead(id, changes), 'Lead saved', 'The lead was not saved. Try again.')}
            >
              Save
            </AdminButton>
          </>
        ) : (
          <AdminButton onClick={onClose}>Close</AdminButton>
        )
      }
    >
      {loadError ? (
        <p role="alert" className="font-semibold text-danger">
          {loadError}
        </p>
      ) : !lead ? (
        <div aria-busy className="space-y-3">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-4 w-3/5" />
        </div>
      ) : (
        <div className="grid gap-x-8 gap-y-6 @3xl:grid-cols-2">
          <section aria-label="About the lead">
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-2 [overflow-wrap:anywhere] [&_dt]:text-ink/75">
              <dt>Mobile</dt>
              <dd>
                <a href={`tel:${lead.mobile}`} className="font-semibold underline underline-offset-4">
                  {lead.mobile}
                </a>
              </dd>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${lead.email}`} className="font-semibold underline underline-offset-4">
                  {lead.email}
                </a>
              </dd>
              <dt>Profile</dt>
              <dd>{lead.profile}</dd>
              <dt>Received</dt>
              <dd>{formatDateTime(lead.created_at)}</dd>
              <dt>Source</dt>
              <dd>
                {sourceLabel(lead.campaign.source)}
                {lead.campaign.medium && ` / ${lead.campaign.medium}`}
              </dd>
              {!isDirect(lead.campaign) && (
                <>
                  <dt>Campaign</dt>
                  <dd>{campaignLabel(lead.campaign.campaign)}</dd>
                  {lead.campaign.content && (
                    <>
                      <dt>Ad content</dt>
                      <dd>{lead.campaign.content}</dd>
                    </>
                  )}
                  {lead.campaign.term && (
                    <>
                      <dt>Search term</dt>
                      <dd>{lead.campaign.term}</dd>
                    </>
                  )}
                </>
              )}
              {lead.notify_status && (
                <>
                  <dt>Email alert</dt>
                  <dd>{EMAIL_ALERT[lead.notify_status] ?? lead.notify_status}</dd>
                </>
              )}
              {lead.handled_at && (
                <>
                  <dt>Last change</dt>
                  <dd>
                    {formatDateTime(lead.handled_at)}
                    {lead.handled_by && ` by ${lead.handled_by}`}
                  </dd>
                </>
              )}
              {lead.note && (
                <>
                  <dt>Inbox note</dt>
                  <dd className="whitespace-pre-line">{lead.note}</dd>
                </>
              )}
              {!canManage && (
                <>
                  <dt>Status</dt>
                  <dd>
                    <LeadTag status={lead.lead_status} />
                  </dd>
                  <dt>Assigned to</dt>
                  <dd>{lead.assigned_to?.full_name ?? 'Not assigned'}</dd>
                  <dt>Follow up on</dt>
                  <dd>{lead.follow_up_on ? formatDay(lead.follow_up_on) : 'No date set'}</dd>
                </>
              )}
            </dl>
            {canManage && (
              <div className="mt-5 grid gap-4 border-t border-ink/25 pt-5 @lg:grid-cols-2">
                <SelectField label="Status" value={status} options={LEAD_STATUS_OPTIONS} disabled={busy !== null} onChange={(e) => setStatus(e.target.value as LeadStatus)} />
                <SelectField
                  label="Assigned to"
                  value={owner}
                  options={[{ value: '', label: 'Not assigned' }, ...people.map((s) => ({ value: String(s.id), label: s.full_name }))]}
                  disabled={busy !== null}
                  onChange={(e) => setOwner(e.target.value)}
                />
                <TextField label="Follow up on" type="date" required={false} value={followUp} disabled={busy !== null} onChange={(e) => setFollowUp(e.target.value)} />
              </div>
            )}
          </section>
          <section aria-labelledby={`lead-${id}-notes`} className="@max-3xl:border-t @max-3xl:border-ink/25 @max-3xl:pt-5">
            <h3 id={`lead-${id}-notes`} className="text-[1.25rem] leading-tight font-bold normal-case not-italic">
              Follow-up notes
            </h3>
            {canManage && (
              <div className="mt-3">
                <TextAreaField
                  label="New note"
                  hint="What was said, and what happens next. The enquirer never sees it."
                  rows={3}
                  value={note}
                  maxLength={NOTE_MAX}
                  disabled={busy !== null}
                  onChange={(e) => setNote(e.target.value)}
                />
                <AdminButton
                  className="mt-3"
                  disabled={!note.trim()}
                  busy={busy === 'note'}
                  busyLabel="Adding…"
                  onClick={() => run('note', () => addLeadNote(id, note), 'Note added', 'The note was not added. Try again.')}
                >
                  Add note
                </AdminButton>
              </div>
            )}
            {lead.history.length === 0 ? (
              <p className="mt-3 text-ink/75">No notes yet.</p>
            ) : (
              <ol className="mt-4 space-y-4">
                {lead.history.map((n) => (
                  <li key={n.id} className="border-l-4 border-yellow pl-3">
                    <p className="text-base text-ink/75">
                      {formatDateTime(n.created_at)}
                      {n.author && `, ${n.author}`}
                    </p>
                    <p className="whitespace-pre-line [overflow-wrap:anywhere]">{n.body}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      )}
      {error && (
        <p role="alert" className="mt-4 font-semibold text-danger">
          {error}
        </p>
      )}
    </Dialog>
  );
}
