import { z } from 'zod';
import { headlineContent } from '@/data/headline';
import { pressContent } from '@/data/press';
import type { PublishedPage } from '@/types/content';
import type { HeadlinePageSections } from '@/types/headline';
import type { PressPageSections } from '@/types/press';
import { headingLines, plain } from './parts';

/**
 * Turns the CMS pages `press` and `headline` (`content/news.py` in the backend) into the shape
 * the pages draw. Banners and the lists' look come from the website's code; the year filters
 * follow the years of the published records.
 */

const text = z.string();
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2025-10-27" → "Oct 27, 2025"; empty when there is no date. */
export function articleDate(value: string): string {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return match ? `${MONTHS[Number(match[2]) - 1]} ${Number(match[3])}, ${match[1]}` : '';
}

/** "2026-01-01" → "Jan 2026". */
export function issueMonth(value: string): string {
  const match = value.match(/^(\d{4})-(\d{2})/);
  return match ? `${MONTHS[Number(match[2]) - 1]} ${match[1]}` : '';
}

const pressSections = z.object({
  list: z.object({ heading: text, text, search_placeholder: text, button_label: text, empty_message: text }),
});
const article = z.object({ id: text, title: text, publisher: text, link: text, published_on: text, year: text });

export function pressFromCms(page: PublishedPage, { draft = false } = {}): PressPageSections {
  const cms = pressSections.partial().parse(page.sections);
  const result: PressPageSections = { banner: pressContent.banner };
  if (!cms.list) return result;
  const shape = draft ? article.partial().extend({ id: text }) : article;
  const items = z.array(shape).default([]).parse(page.collections.articles).map((record) => ({
    id: record.id,
    year: Number(record.year) || Number(record.published_on?.slice(0, 4)) || 0,
    publisher: record.publisher ?? '',
    date: articleDate(record.published_on ?? ''),
    title: record.title ?? '',
    href: record.link ?? '',
  }));
  const years = [...new Set(items.map((item) => item.year).filter(Boolean))].sort((a, b) => b - a);
  const all = years.length > 1 ? `${years.at(-1)} - ${years[0]}` : String(years[0] ?? '');
  result.list = {
    ...pressContent.list,
    heading: plain(cms.list.heading),
    headingLines: headingLines(cms.list.heading, 'outline-highlight'),
    description: cms.list.text,
    searchPlaceholder: cms.list.search_placeholder,
    ctaLabel: cms.list.button_label,
    emptyMessage: cms.list.empty_message,
    yearOptions: years.length > 1 ? [{ label: all, years: null }, ...years.map((y) => ({ label: String(y), years: [y] }))] : [{ label: all, years: null }],
    items,
  };
  return result;
}

const headlineSections = z.object({
  list: z.object({
    heading: text,
    search_placeholder: text,
    preview_label: text,
    download_label: text,
    unavailable_label: text,
    empty_message: text,
  }),
});
const issue = z.object({ id: text, title: text, issue_date: text, pdf: z.object({ url: text }).nullable() });

export function headlineFromCms(page: PublishedPage, { draft = false } = {}): HeadlinePageSections {
  const cms = headlineSections.partial().parse(page.sections);
  const result: HeadlinePageSections = { banner: headlineContent.banner };
  if (!cms.list) return result;
  const shape = draft ? issue.partial().extend({ id: text }) : issue;
  const issues = z.array(shape).default([]).parse(page.collections.issues).map((record) => ({
    id: record.id,
    title: record.title ?? '',
    date: issueMonth(record.issue_date ?? ''),
    year: Number(record.issue_date?.slice(0, 4)) || 0,
    pdf: record.pdf?.url,
  }));
  const years = [...new Set(issues.map((i) => i.year).filter(Boolean))].sort((a, b) => a - b);
  result.headline = {
    ...headlineContent.headline,
    heading: plain(cms.list.heading),
    headingLines: headingLines(cms.list.heading, 'outline-highlight'),
    searchPlaceholder: cms.list.search_placeholder,
    previewLabel: cms.list.preview_label,
    downloadLabel: cms.list.download_label,
    unavailableLabel: cms.list.unavailable_label,
    emptyMessage: cms.list.empty_message,
    years,
    defaultYear: years.at(-1) ?? new Date().getFullYear(),
    issues,
  };
  return result;
}
