import { SectionWrapper } from '@/components/layout/SectionWrapper';
import { StickerCard } from '@/components/brand/StickerCard';
import { EmptyState } from '@/components/feedback/EmptyState';
import { Button } from '@/components/ui/Button';
import { formatDate } from '@/lib/utils/format';
import type { EventSummary } from '@/types';

export function EventsStrip({ events }: { events: EventSummary[] }) {
  return (
    <SectionWrapper>
      <h2>Upcoming events.</h2>
      <p className="mt-4 max-w-prose">
        Discover upcoming talks, creative sessions, and industry conversations that inspire, connect, and engage.
      </p>

      <div className="mt-10">
        {events.length === 0 ? (
          <EmptyState
            title="No upcoming events yet"
            description="New talks and sessions will appear here once they are published."
            actionLabel="View all events"
            actionHref="/events"
          />
        ) : (
          <>
            <ul className="grid gap-6 md:grid-cols-3">
              {events.slice(0, 3).map((e, i) => (
                <li key={e.id}>
                  <StickerCard tilt={i % 2 ? 2 : -2}>
                    <p className="font-display text-xl font-bold">{e.tag ?? 'Event'}</p>
                    <p className="mt-1">{e.title}</p>
                    <p className="mt-3 text-caption">{formatDate(e.date)}</p>
                  </StickerCard>
                </li>
              ))}
            </ul>
            <Button href="/events" className="mt-8">View all events</Button>
          </>
        )}
      </div>
    </SectionWrapper>
  );
}
