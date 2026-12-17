import { z } from 'zod';
import type { HeadingEmphasis, HeadingLine, ImageAsset } from '@/types/homepage';

/** Pieces that every CMS page adapter needs. */

/** A published picture, or null where none is chosen. */
export const media = z.object({ url: z.string().min(1), width: z.number().positive(), height: z.number().positive(), alt: z.string() }).nullable();
export type PictureFile = z.infer<typeof media>;

/** Drawn in a preview where no picture is chosen yet. */
const EMPTY_PICTURE = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><path fill="#d9d5c5" d="M0 0h8v8H0z"/></svg>')}`;

/** A required picture. Without one, a preview shows a blank of this size and a published page is refused. */
export function pictureFromCms(file: PictureFile, size: { width: number; height: number }, draft: boolean): ImageAsset {
  if (file) return { src: file.url, alt: file.alt, width: file.width, height: file.height };
  if (!draft) throw new Error('Published content has no picture where one is required');
  return { src: EMPTY_PICTURE, alt: '', width: size.width, height: size.height };
}

/** "Where *Creativity*\nEarns" as lines of capitals, with the starred words emphasised. */
export function headingLines(heading: string, emphasis: HeadingEmphasis): HeadingLine[] {
  return heading.split('\n').map((line) => ({
    segments: line
      .split(/(\*[^*]+\*)/)
      .map((part) => {
        const starred = part.startsWith('*');
        const words = part.replaceAll('*', '').trim().toLocaleUpperCase('en');
        return starred ? { text: words, emphasis } : { text: words };
      })
      .filter((segment, _, all) => segment.text || all.length === 1),
  }));
}

/** The same heading as plain text, for screen readers. */
export const plain = (heading: string) => heading.replaceAll('*', '').replaceAll('\n', ' ');
export const highlighted = (heading: string) => (heading.match(/\*([^*]+)\*/)?.[1] ?? '').toLocaleUpperCase('en');
export const paragraphs = (value: string) => value.split(/\n{2,}/);
