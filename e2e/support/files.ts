import type { Page } from '@playwright/test';
import type { Upload } from './api';

type ImageType = 'image/png' | 'image/jpeg' | 'image/webp';
const EXTENSION: Record<ImageType, string> = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' };

/**
 * A small image drawn by the browser, with `label` written on it so that every run uploads
 * new bytes (the library refuses exact duplicates). `transparent` leaves the corners clear.
 */
export async function drawImage(page: Page, type: ImageType, label: string, transparent = false): Promise<Upload> {
  const base64 = await page.evaluate(
    async ({ type, label, transparent }) => {
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 400;
      const g = canvas.getContext('2d')!;
      if (!transparent) {
        g.fillStyle = '#f5f0e6';
        g.fillRect(0, 0, 640, 400);
      }
      g.fillStyle = '#1f7a4d';
      g.beginPath();
      g.arc(320, 200, 150, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#000';
      g.font = 'bold 28px sans-serif';
      g.fillText(label, 40, 210);
      const blob = await new Promise<Blob>((done) => canvas.toBlob((b) => done(b!), type, 0.9));
      const bytes = new Uint8Array(await blob.arrayBuffer());
      let text = '';
      for (const b of bytes) text += String.fromCharCode(b);
      return { data: btoa(text), real: blob.type };
    },
    { type, label, transparent },
  );
  if (base64.real !== type) throw new Error(`This browser cannot make ${type} images`);
  const name = `${label.replace(/\W+/g, '-').toLowerCase()}.${EXTENSION[type]}`;
  return { name, mimeType: type, buffer: Buffer.from(base64.data, 'base64') };
}

/** A one-page PDF made by Chromium. */
export async function makePdf(page: Page, label: string): Promise<Upload> {
  const sheet = await page.context().newPage();
  await sheet.setContent(`<h1>${label}</h1><p>Module 1 regression test document.</p>`);
  const buffer = await sheet.pdf({ format: 'A4' });
  await sheet.close();
  return { name: `${label.replace(/\W+/g, '-').toLowerCase()}.pdf`, mimeType: 'application/pdf', buffer };
}

/** Text pretending to be a PNG. */
export const fakeImage = (label: string): Upload => ({
  name: `${label.replace(/\W+/g, '-').toLowerCase()}-not-an-image.png`,
  mimeType: 'image/png',
  buffer: Buffer.from(`This is plain text, not a picture (${label}).`),
});

/** A PNG signature followed by `bytes` of padding: larger than the library accepts. */
export const oversizedImage = (label: string, bytes: number): Upload => ({
  name: `${label.replace(/\W+/g, '-').toLowerCase()}-too-large.png`,
  mimeType: 'image/png',
  buffer: Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(bytes)]),
});
