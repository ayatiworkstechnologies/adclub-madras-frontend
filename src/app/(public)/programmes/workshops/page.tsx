import type { Metadata } from 'next';
import { ProgrammeSections } from '@/components/sections/programmes/ProgrammeSections';
import { contentMetadata } from '@/lib/cms/metadata';
import { SITE_METADATA } from '@/lib/constants/site-metadata';
import { getProgrammePage } from '@/services/programmes.service';

const TITLE = 'Workshops';

export async function generateMetadata(): Promise<Metadata> {
  const { content, seo } = await getProgrammePage('workshops');
  const title = content?.title ?? TITLE;
  return seo ? contentMetadata(seo, { ...SITE_METADATA, title }) : { title };
}

export default async function WorkshopsPage() {
  const { content } = await getProgrammePage('workshops');
  return <ProgrammeSections content={content ?? { title: TITLE, paragraphs: [] }} />;
}
