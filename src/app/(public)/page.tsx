import type { Metadata } from 'next';
import { HomeSections } from '@/components/sections/home';
import { contentMetadata } from '@/lib/cms/metadata';
import { SITE_METADATA } from '@/lib/constants/site-metadata';
import { getHomepage } from '@/services/homepage.service';
import { publicMetadata } from '@/lib/seo/site';

export async function generateMetadata(): Promise<Metadata> {
  return publicMetadata('/', await pageMetadata());
}

async function pageMetadata(): Promise<Metadata> {
  const { title, ...rest } = contentMetadata((await getHomepage()).seo, SITE_METADATA);
  // The front page carries the whole title, without the site name added to it.
  return { ...rest, title: { absolute: String(title) } };
}

export default async function HomePage() {
  return <HomeSections content={(await getHomepage()).content} />;
}
