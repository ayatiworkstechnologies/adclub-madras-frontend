import type { Metadata } from 'next';
import { AboutSections } from '@/components/sections/about/AboutSections';
import { contentMetadata } from '@/lib/cms/metadata';
import { SITE_METADATA } from '@/lib/constants/site-metadata';
import { getAboutPage } from '@/services/about.service';
import { publicMetadata } from '@/lib/seo/site';

const DEFAULTS: Metadata = {
  title: 'About Us',
  description:
    'A legacy of creative minds: the Advertising Club Madras brings together advertising and related-industry professionals for learning, networking and the MADDYS awards.',
};

export async function generateMetadata(): Promise<Metadata> {
  return publicMetadata('/about', await pageMetadata());
}

async function pageMetadata(): Promise<Metadata> {
  const { seo } = await getAboutPage();
  // Without CMS metadata, the sharing tags come from the layout.
  return seo ? contentMetadata(seo, { ...SITE_METADATA, ...DEFAULTS }) : DEFAULTS;
}

export default async function AboutPage() {
  return <AboutSections content={(await getAboutPage()).content} />;
}
