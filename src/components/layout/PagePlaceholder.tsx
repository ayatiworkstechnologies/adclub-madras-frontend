import { SectionWrapper } from '@/components/layout/SectionWrapper';

export function PagePlaceholder({ title, week }: { title: string; week: number }) {
  return (
    <SectionWrapper>
      <h1>{title}</h1>
      {/* <p className="mt-4 max-w-prose">This page is scheduled for Week {week}. Build it from the approved design.</p> */}
    </SectionWrapper>
  );
}
