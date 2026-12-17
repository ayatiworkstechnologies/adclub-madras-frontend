import { PageBanner } from '@/components/sections/PageBanner';
import type { EventsPageSections } from '@/types/events';
import { BillboardIntro } from './BillboardIntro';
import { EventsList } from './EventsList';
import { PillarAccordion } from './PillarAccordion';

/** Events calendar. One paper sheet behind every section; `--dp` is one 1440-artboard pixel. A section that is absent is not drawn. */
export function EventsSections({ content }: { content: EventsPageSections }) {
  return (
    <div className="paper-tile @container relative overflow-x-clip [--dp:calc(min(100cqw,1440px)/1440)]">
      <PageBanner content={content.banner} />
      {content.intro && <BillboardIntro content={content.intro} />}
      {content.pillars && <PillarAccordion content={content.pillars} />}
      {content.list && <EventsList content={content.list} />}
    </div>
  );
}
