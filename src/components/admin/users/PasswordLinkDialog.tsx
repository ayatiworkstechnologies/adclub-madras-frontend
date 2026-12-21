'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { AdminButton } from '@/components/admin/ui/Button';
import { Dialog } from '@/components/admin/ui/Dialog';
import { TextField } from '@/components/admin/ui/Field';
import { formatDateTime } from '@/lib/admin/format';
import type { PasswordLink } from '@/types/admin';

/** Shows a one-time password link. It cannot be shown again, because only its digest is stored. */
export function PasswordLinkDialog({ name, link, open, onClose }: { name: string; link: PasswordLink; open: boolean; onClose: () => void }) {
  const [copied, setCopied] = useState<string | null>(null);
  // After the #, so that it never reaches a server log.
  const address = `${window.location.origin}/set-password#${link.token}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(link.token);
    } catch {
      setCopied(null);
    }
  };
  const done = copied === link.token;

  return (
    <Dialog
      open={open}
      title={`Password link for ${name}`}
      onClose={onClose}
      footer={
        <>
          <AdminButton onClick={onClose}>Close</AdminButton>
          <AdminButton variant="primary" onClick={copy}>
            {done ? <Check aria-hidden size={18} /> : <Copy aria-hidden size={18} />}
            {done ? 'Copied' : 'Copy link'}
          </AdminButton>
        </>
      }
    >
      <p>
        Send this link to {name} yourself, privately. It lets them choose a password, works once, and expires on {formatDateTime(link.expires_at)}.
      </p>
      <TextField label="Link" value={address} readOnly onFocus={(e) => e.target.select()} hint="You cannot see it again after closing. You can always make a new one." className="mt-4" />
      <p role="status" className="sr-only">
        {done && 'Link copied'}
      </p>
    </Dialog>
  );
}
