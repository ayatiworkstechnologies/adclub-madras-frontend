import type { MediaItem, MediaKind } from '@/types/admin';

/** Remembers grid or list. Display only. Shared by server and client. */
export const MEDIA_VIEW_COOKIE = 'admin_media_view';
export type MediaView = 'grid' | 'list';

export const MEDIA_ACCEPT: Record<MediaKind, { mimes: string[]; label: string }> = {
  image: { mimes: ['image/png', 'image/jpeg', 'image/webp'], label: 'PNG, JPEG or WebP' },
  document: { mimes: ['application/pdf'], label: 'PDF' },
};

export const kindOfFile = (file: File) => (Object.keys(MEDIA_ACCEPT) as MediaKind[]).find((k) => MEDIA_ACCEPT[k].mimes.includes(file.type));

const TYPE_LABELS: Record<string, string> = { 'image/png': 'PNG', 'image/jpeg': 'JPEG', 'image/webp': 'WebP', 'application/pdf': 'PDF' };
export const mediaTypeLabel = (m: MediaItem) => TYPE_LABELS[m.mime_type] ?? m.mime_type;

export const formatDimensions = (width: number, height: number) => `${width} × ${height}`;

/** "PNG, 1200 × 800" */
export const mediaSummary = (m: MediaItem) => [mediaTypeLabel(m), m.width && m.height && formatDimensions(m.width, m.height)].filter(Boolean).join(', ');
