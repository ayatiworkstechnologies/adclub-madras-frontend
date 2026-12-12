import { PGDA_URL } from '@/lib/constants/nav';
import type { EventDetailContent, EventsPageContent } from '@/types/events';
import { EVENT_ARCHIVE } from './events-archive';

/** All events-page artwork lives in `public/images/events/` (placeholders until the final exports land). */
const IMG = '/images/events';

export const eventsContent: EventsPageContent = {
  banner: {
    eyebrow: 'Ad ‘clubbin’ Calendar',
    headingLines: ['Creativity', 'Comes Alive.'],
    tagline: '',
    breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Ad ‘clubbin’ Calendar' }],
    image: { src: `${IMG}/event-web.png`, alt: '', width: 1440, height: 600 },
    mobileImage: { src: `${IMG}/event-mob.png`, alt: '', width: 420, height: 600 },
  },

  intro: {
    sectionId: 'billboard',
    heading: 'Your billboard to what’s next.',
    headingLines: [
      { segments: [{ text: 'YOUR' }, { text: 'BILLBOARD', emphasis: 'outline-highlight' }] },
      { segments: [{ text: 'TO WHAT’S NEXT.' }] },
    ],
    paragraphs: [
      'Welcome to the calendar that keeps Chennai’s advertising story alive. At Ad Club Madras, our experiences aren’t just events — they’re campaigns for creativity, workshops for wisdom, and festivals for fun. Think of this page as your billboard to what’s next.',
    ],
    illustration: { src: `${IMG}/img.png`, alt: 'The Ad Club mascot presenting a billboard of upcoming events', width: 420, height: 300 },
  },

  pillars: {
    sectionId: 'pillars',
    heading: 'Inspire, Educate, Engage',
    background: { src: `${IMG}/snake.png`, alt: '', width: 1320, height: 356 },
    cardBackground: { src: `${IMG}/flow.png`, alt: '', width: 332, height: 297 },
    pillars: [
      {
        id: 'inspire',
        title: '01 - Inspire',
        subtitle: 'Where creativity meets recognition.',
        programmes: [
          {
            title: 'MADDYs',
            href: '/maddys',
            description:
              'One full night (and sometimes day) of celebrating advertising every year between May and July. The MADDYs are the Oscars of Chennai’s ad world, where agencies proudly showcase craft, creativity, and campaigns that made the year unforgettable.',
          },
          {
            title: 'AdTalks',
            href: '/programmes/adtalks',
            description:
              'Offline meet-ups typically on the last Friday of the month. A leading voice from the industry ecosystem (creative, marketing, digital, media, innovation) shares insights over an evening that feels more like a conversation than a lecture.',
          },
          {
            title: 'Deadline',
            description:
              'Our annual action-packed challenge. Teams crack a live client brief in just 72 hours, pushing creativity, strategy, and teamwork to the limit. Present ideas to industry judges and walk away with mentorship, internships, and bragging rights.',
          },
          {
            title: 'Sparks',
            href: '/programmes/sparks',
            description:
              'Fortnightly online sessions with speakers from across India and the globe. Twenty sessions a year, typically on the 2nd and 4th Thursday, designed to ignite fresh thinking and keep you plugged into the pulse of the industry.',
          },
        ],
      },
      {
        id: 'educate',
        title: '02 - Educate',
        subtitle: 'Where knowledge sharpens careers',
        programmes: [
          {
            title: 'PGDAM',
            href: PGDA_URL,
            description:
              'One flagship program per year. An offline course with 300+ hours of expert weekend sessions, designed and delivered by seasoned advertising professionals. It blends real-world insights with academic rigor, backed by internships, mentorship, and networking.',
          },
          {
            title: 'Elevate',
            description:
              'Six sessions a year, with offline workshops every alternate month. From AI and copywriting to planning, social, and media, this is hands-on training from professionals who know how to make knowledge stick.',
          },
          {
            title: 'Admates',
            description:
              'Our ongoing student connect program across colleges in Tamil Nadu, nurturing young talent by introducing advertising and marketing early with practical skills and industry exposure.',
          },
        ],
      },
      {
        id: 'engage',
        title: '03 - Engage',
        subtitle: 'Where Community and creativity collide',
        programmes: [
          {
            title: 'Headline',
            description: 'Twelve issues a year. Our monthly newsletter captures the pulse of the club—student achievements, workshops, industry insights, and the most impactful campaigns shaping Chennai’s creative landscape.',
          },
          {
            title: 'Brand & Brew',
            description: 'Six events a year. Test your advertising and marketing savvy with our engaging quiz, held every two months. Sharpen your knowledge, win prizes, and stay connected with the club’s vibe.',
          },
          {
            title: 'Adrenaline',
            description: 'The most awaited annual sports event of ACM. Four sports—badminton, snow bowling, pickleball, and cricket—where adrenaline rushes, friendships are forged, and legends are born.',
          },
        ],
      },
    ],
  },

  list: {
    sectionId: 'events-list',
    heading: 'All events',
    filters: [
      { id: 'all', label: 'All' },
      { id: 'upcoming', label: 'Upcoming' },
      { id: 'inspire', label: 'Inspire' },
      { id: 'educate', label: 'Educate' },
      { id: 'engage', label: 'Engage' },
    ],
    pageSize: 4,
    strip: { src: `${IMG}/rect.png`, alt: '', width: 1440, height: 220 },
    hoverStrip: { src: `${IMG}/yellow-rect.png`, alt: '', width: 1440, height: 220 },
    tagPaper: { src: `${IMG}/paper.png`, alt: '', width: 360, height: 260 },
    pin: { src: `${IMG}/pin.png`, alt: '', width: 80, height: 80 },
    emptyMessage: 'Nothing on the calendar here yet. Check back soon, new sessions are added every month.',
    events: EVENT_ARCHIVE,
  },
};

export const eventDetailContent: EventDetailContent = {
  banner: {
    eyebrow: 'Ad ‘clubbin’ Calendar',
    headingLines: ['Creativity', 'Comes Alive.'],
    tagline: '',
    breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Ad ‘clubbin’ Calendar' }],
    image: { src: `${IMG}/event-web.png`, alt: '', width: 1440, height: 600 },
    mobileImage: { src: `${IMG}/event-mob.png`, alt: '', width: 420, height: 600 },
  },
  back: { label: 'Back', href: '/events#events-list' },
  wave: { src: `${IMG}/detail-wave.png`, alt: '', width: 1440, height: 548 },
  posterFrame: { src: `${IMG}/poster-frame.png`, alt: '', width: 380, height: 470 },
  mascot: { src: `${IMG}/design.png`, alt: '', width: 200, height: 130 },
  posterFallback: { src: `${IMG}/billboard.png`, alt: '', width: 420, height: 300 },
};

/** Looks an event up by its detail-page slug. */
export const getEventBySlug = (slug: string) => eventsContent.list.events.find((event) => event.slug === slug);
