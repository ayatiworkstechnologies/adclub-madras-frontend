import type { Metadata } from 'next';
import { PgdamDesign } from '@/components/sections/pgdam/PgdamDesign';
import { contentMetadata } from '@/lib/cms/metadata';
import { SITE_METADATA } from '@/lib/constants/site-metadata';
import { getPgdaPage } from '@/services/pgda.service';
import { publicMetadata } from '@/lib/seo/site';

const DEFAULTS: Metadata = {
  title: 'PGDA 2026–2027 — Post Graduate Diploma in Advertising',
  description:
    'A contemporary, industry-immersed advertising programme by Advertising Club Madras, taught by the people running Chennai’s agencies.',
};

export async function generateMetadata(): Promise<Metadata> {
  return publicMetadata('/pgda/2026-2027', await pageMetadata());
}

async function pageMetadata(): Promise<Metadata> {
  const { seo } = await getPgdaPage();
  return seo ? contentMetadata(seo, { ...SITE_METADATA, ...DEFAULTS }) : DEFAULTS;
}

export default async function Page() {
  return <PgdamDesign content={(await getPgdaPage()).content} />;
}
