import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProgrammeSections } from '@/components/sections/programmes/ProgrammeSections';
import { contentMetadata } from '@/lib/cms/metadata';
import { SITE_METADATA } from '@/lib/constants/site-metadata';
import { getProgrammePage } from '@/services/programmes.service';

const TITLE = '#AdTalks';

export async function generateMetadata(): Promise<Metadata> {
  const { content, seo } = await getProgrammePage('adtalks');
  const title = content?.title ?? TITLE;
  return seo ? contentMetadata(seo, { ...SITE_METADATA, title }) : { title };
}

export default async function AdTalksPage() {
  const { content } = await getProgrammePage('adtalks');
  // No page until the CMS has published content for it.
  if (!content) notFound();
  return <ProgrammeSections content={content} />;
}
