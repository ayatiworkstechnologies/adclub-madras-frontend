import { Button } from '@/components/ui/Button';
import { OutlineHeading } from '@/components/brand/OutlineHeading';
import { StickerCard } from '@/components/brand/StickerCard';
import { SectionWrapper } from '@/components/layout/SectionWrapper';

export function Heritage() {
  return (
    <SectionWrapper>
      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <OutlineHeading before="The" outlined="Heartbeat" after="of creativity since 1956." className="text-h2" />
          <p className="mt-6 max-w-prose">
            AdClub Madras has been at the heart of Chennai&rsquo;s advertising industry since 1956, bringing
            together creative minds, advertising professionals, media leaders, marketers, and students.
          </p>
          <Button href="/about" className="mt-6">Explore our journey</Button>
        </div>
        <div className="space-y-8">
          <p className="font-hand text-tagline">
            A command center for innovation that invites you to take center stage. Rooted in rich advertising
            heritage, we&rsquo;re future-ready and unrivaled.
          </p>
          <StickerCard tone="charcoal" tilt={-3} className="max-w-xs">
            <p className="font-display text-xl font-bold">Career Growth</p>
            <p>Future Opportunities</p>
          </StickerCard>
        </div>
      </div>
    </SectionWrapper>
  );
}
