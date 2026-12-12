import type { MembershipPageContent } from '@/types/membership';

/** All membership artwork lives in `public/images/membership/`. */
const IMG = '/images/membership';

export const membershipContent: MembershipPageContent = {
  banner: {
    eyebrow: 'Become A Member',
    headingLines: ['Disrupt With', 'Distinction'],
    tagline: '',
    breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Membership' }],
    image: { src: `${IMG}/member-banner.png`, alt: '', width: 1440, height: 600 },
    mobileImage: { src: `${IMG}/mob-banner.png`, alt: '', width: 420, height: 600 },
  },

  intro: {
    sectionId: 'united-by-creativity',
    heading: 'United by Creativity.',
    headingLines: [{ segments: [{ text: 'UNITED BY' }, { text: 'CREATIVITY.', emphasis: 'outline-highlight' }] }],
    paragraphs: [
      "With over 1,000+ dynamic voices and counting, Ad Club Madras unites every pulse of the advertising ecosystem. Be it clients and marketers to agencies, production houses, and media, we remain one of India's oldest and most influential creative institutions.",
      "For nearly seven decades, we've been the epicenter of innovative disruption, the hub where advertising, media, and marketing professionals, students, and visionaries converge to shape the future of the craft.",
    ],
    laurelLeft: { src: `${IMG}/left.png`, alt: '', width: 103, height: 200 },
    laurelRight: { src: `${IMG}/right.png`, alt: '', width: 103, height: 200 },
  },

  benefits: {
    sectionId: 'why-become-a-member',
    heading: 'Why Become a Member?',
    headingLines: [
      { segments: [{ text: 'WHY' }, { text: 'BECOME', emphasis: 'outline-highlight' }] },
      { segments: [{ text: 'A MEMBER?' }] },
    ],
    quote:
      "“Membership isn't just about access, it's about belonging. It's about securing your place in Chennai's advertising story, joining a dynamic community of creative professionals, and positioning yourself at the heart of innovation, collaboration, and recognition.”",
    dots: { src: `${IMG}/dots.png`, alt: '', width: 124, height: 124 },
    benefits: [
      {
        number: '01',
        title: 'Connect & Collaborate.',
        description: 'Meet, mingle, and exchange ideas with advertising, media, and creative professionals who drive the industry forward.',
        tone: 'ink',
        background: { src: `${IMG}/black-down.png`, alt: '', width: 327, height: 297 },
        icon: { src: `${IMG}/hand.png`, alt: '', width: 130, height: 87 },
      },
      {
        number: '02',
        title: 'Learn & Lead.',
        description: "Level up your skills through workshops, seminars, and masterclasses led by industry leaders who've been there, done that.",
        tone: 'green',
        background: { src: `${IMG}/green.png`, alt: '', width: 339, height: 278 },
        icon: { src: `${IMG}/educ.png`, alt: '', width: 130, height: 87 },
      },
      {
        number: '03',
        title: 'Gain Exposure.',
        description: 'Access to top speakers and thought leaders from advertising, media, communications, PR, and beyond.',
        tone: 'yellow',
        background: { src: `${IMG}/yellow.png`, alt: '', width: 340, height: 277 },
        icon: { src: `${IMG}/acco.png`, alt: '', width: 130, height: 87 },
      },
      {
        number: '04',
        title: 'Exclusive Access.',
        description: "Enjoy free or discounted entry to Ad Club events, seminars, and signature programs that keep you plugged into what's next.",
        tone: 'charcoal',
        background: { src: `${IMG}/black-up.png`, alt: '', width: 327, height: 304 },
        icon: { src: `${IMG}/vip.png`, alt: '', width: 130, height: 87 },
      },
    ],
  },

  fees: {
    sectionId: 'membership-fees',
    heading: 'Annual Membership Fees.',
    headingLines: [{ segments: [{ text: 'ANNUAL MEMBERSHIP' }, { text: 'FEES.', emphasis: 'outline-highlight' }] }],
    period: '(April – March).',
    ticket: { src: `${IMG}/fees-card.png`, alt: '', width: 390, height: 234 },
    tiers: [
      { id: 'corporate', highlight: 'Corporate', label: 'Membership', fee: 6000, gstRate: 18 },
      { id: 'individual', highlight: 'Individual', label: 'Membership', fee: 2500, gstRate: 18 },
      { id: 'student', highlight: 'Student', label: 'Membership', fee: 1000, gstRate: 18 },
    ],
    cta: { label: 'Join Now', href: '/contact', ariaLabel: 'Join Ad Club Madras' },
  },
};
