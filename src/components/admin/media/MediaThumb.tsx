'use client';

import { useState } from 'react';
import { FileText, ImageOff } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { MediaItem } from '@/types/admin';

/**
 * Picture of a media item, filling its box. Always decorative: the item's name is
 * shown beside it. A plain `<img>`, because the Next.js image optimiser cannot
 * send the session cookie that private files need.
 */
export function MediaThumb({ item, large = false, className }: { item: MediaItem; large?: boolean; className?: string }) {
  const [failed, setFailed] = useState(false);
  const src = large ? item.preview_url : item.thumb_url;
  const Icon = item.kind === 'document' ? FileText : ImageOff;

  if (item.kind === 'document' || failed || !src) {
    return (
      <span className={cn('grid place-items-center bg-ivory text-ink/65', className)}>
        <Icon aria-hidden className="size-2/5 max-h-20 max-w-20" strokeWidth={1.25} />
      </span>
    );
  }
  return (
    <span className={cn('admin-checker block overflow-hidden', className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} className="size-full object-contain" />
    </span>
  );
}
