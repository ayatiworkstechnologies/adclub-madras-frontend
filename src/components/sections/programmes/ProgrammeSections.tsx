import { SectionWrapper } from '@/components/layout/SectionWrapper';
import type { ProgrammeContent } from '@/types/programmes';

/**
 * #AdTalks, Sparks and Workshops, for visitors and for the CMS preview. Plain title and text
 * until these pages have an approved design.
 */
export function ProgrammeSections({ content }: { content: ProgrammeContent }) {
  return (
    <SectionWrapper>
      <h1 className="[overflow-wrap:anywhere]">{content.title}</h1>
      {content.paragraphs.map((paragraph, i) => (
        <p key={i} className="mt-4 max-w-prose whitespace-pre-line [overflow-wrap:anywhere]">
          {paragraph}
        </p>
      ))}
    </SectionWrapper>
  );
}
