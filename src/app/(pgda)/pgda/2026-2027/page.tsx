import type { Metadata } from 'next';
import { PgdamDesign } from '@/components/sections/pgdam/PgdamDesign';

export const metadata: Metadata = {
  title: 'PGDA 2026–2027 — Post Graduate Diploma in Advertising',
  description:
    'A contemporary, industry-immersed advertising programme by Advertising Club Madras, taught by the people running Chennai’s agencies.',
};

export default function Page() {
  return <PgdamDesign />;
}
