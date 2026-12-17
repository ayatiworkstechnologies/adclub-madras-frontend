import type { Metadata } from 'next';
import { HomeSections } from '@/components/sections/home';
import { contentMetadata } from '@/lib/cms/metadata';
import { SITE_METADATA } from '@/lib/constants/site-metadata';
import { getHomepage } from '@/services/homepage.service';

export async function generateMetadata(): Promise<Metadata> {
  const { title, ...rest } = contentMetadata((await getHomepage()).seo, SITE_METADATA);
  // The front page carries the whole title, without the site name added to it.
  return { ...rest, title: { absolute: String(title) } };
}

export default async function HomePage() {
  return <HomeSections content={(await getHomepage()).content} />;
}
