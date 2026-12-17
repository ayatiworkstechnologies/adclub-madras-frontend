import type { AboutPageContent } from '@/types/about';
import { executiveCommittee } from './executive-committee';

/**
 * Local About Us content, transcribed from the approved design (about.svg).
 * Served through `src/services/about.service.ts`; replaced by the CMS payload
 * once the FastAPI Admin CMS is live.
 */
export const aboutContent: AboutPageContent = {
  banner: {
    eyebrow: 'About Us',
    headingLines: ['Who We', 'Are?'],
    tagline: 'Inspire. Educate. Engage.',
    breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'About Us' }],
    image: { src: '/images/about/about-banner.png', alt: '', width: 1440, height: 600 },
  },

  navItems: [
    { label: 'A Legacy of Creative Minds', sectionId: 'legacy-creative-minds' },
    { label: 'A Remarkable Journey', sectionId: 'remarkable-journey' },
    { label: 'Past Presidents', sectionId: 'past-presidents' },
    { label: 'Executive Committee', sectionId: 'executive-committee' },
    { label: 'Our Facilities', sectionId: 'our-facilities' },
    { label: 'Legendary Journey', sectionId: 'legendary-journey' },
  ],

  legacy: {
    sectionId: 'legacy-creative-minds',
    heading: 'A Legacy of Creative Minds.',
    headingLines: [
      { segments: [{ text: 'A LEGACY OF' }, { text: 'CREATIVE', emphasis: 'outline-highlight' }] },
      { segments: [{ text: 'MINDS.' }] },
    ],
    highlightedWord: 'CREATIVE',
    paragraphs: [
      'Advertising rides on the wheels of creative energy, brainstorming, insights and the recognition of creative brilliance. The Ad Club Madras has brought more than 1000 enthusiastic advertising & related-industry professionals on board for a non-stop whimsical journey of learning.',
      'Members can look forward to quality seminars and conferences of current trends, trendsetters, and eminent Business Executives from throughout India and a grand finale award to recognize top performers in the Industry. We also provide a wonderful opportunity for the members to zealously participate in various sports competitions like Cricket, Bowling, Badminton, Table Tennis and more.',
      'The Advertising Club Madras is one of the oldest clubs in India with over 65 years of legacy. The club has been promoted by stalwarts of yesteryears, who were committed professionals and had the larger picture of providing a platform for practising advertising professionals to meet and exchange ideas for the betterment of the industry.',
      'In keeping with the current trends of the economy, Advertising industry has also evolved to meet the current challenges. The club organises regular Gyan Series of speaker meets, where some of the top notch professionals from across the country share their experience and learnings for the benefit of our Club members.',
      'Since 1977, Advertising Club Madras is recognising the industry work through its Maddys & Advertising Award. Any association is only as strong as its members. We urge you to please renew the membership for this year at the earliest. In case you are a fresh member do send in your registration as you have a lot of value to be acquired. How do you benefit?',
    ],
    photo: {
      src: '/images/about/legacy-creative-minds.webp',
      alt: 'A creative studio desk with a photo-editing monitor, a laptop, a camera and pinned prints on the wall',
      width: 1048,
      height: 590,
    },
    benefits: [
      { highlight: 'Participate in the Gyan series,', text: 'learn from experts and get the best practices to be adopted in your work or business.' },
      { highlight: 'Network', text: 'with your industry colleagues, and share your learnings with everyone.' },
      {
        highlight: 'Avail of special discounts for the PGDAM course.',
        text: 'Have you deputed your office colleagues to join this course? Please visit our website for registration and course details.',
      },
    ],
    contact: {
      text: 'For more information do contact our Secretariat at,',
      emailLabel: 'Email:',
      email: 'admin@adclubmadras.com',
      phones: [
        { label: '8248717152', dial: '8248717152' },
        // Chennai landline; the 044 STD code matches the site-wide contact details.
        { label: '044 42694778', dial: '04442694778' },
      ],
    },
  },

  journey: {
    sectionId: 'remarkable-journey',
    heading: 'A Remarkable Journey',
    headingLines: [{ segments: [{ text: 'A' }, { text: 'REMARKABLE', emphasis: 'outline-highlight' }] }, { segments: [{ text: 'JOURNEY' }] }],
    highlightedWord: 'REMARKABLE',
    intro:
      '20 creative minds came together on 18th February, 1956 over cups of tea; and they brewed the Ad Club Madras. The club has grown stronger over the decades, enriched by the members who continue to elevate excellence in advertising. Today, the club enjoys recognition by notable individuals and organizations across the country.',
    // Transcribed from the supplied milestone reference image.
    milestones: [
      { id: 'milestone-1956', year: '1956', description: 'The Ad Club of Madras is established.', displayOrder: 1 },
      {
        id: 'milestone-1977',
        year: '1977',
        description:
          'The Maddys become the first major advertising award show in South India and recognizes excellence in creative advertising across the region for all agencies, clients and brand custodians.',
        displayOrder: 2,
      },
      {
        id: 'milestone-1986',
        year: '1986',
        description:
          'The Ad Club adds yet another major annual event — a Panel Discussion on the current advertising topic. This has since evolved to include speaker meets and Gyan series.',
        displayOrder: 3,
      },
      {
        id: 'milestone-1994',
        year: '1994',
        description:
          'The Ad Club launches The Great Debate. The format is a Parliamentary-style live debate on advertising industry topics featuring national-level leaders in Marketing, Media and Creative.',
        displayOrder: 4,
      },
      {
        id: 'milestone-1995',
        year: '1995',
        description:
          'The Ad Club launches PGDAM — a premier advertising diploma program in collaboration with top ad professionals in Chennai. It’s now one of the most sought-after industry certification courses.',
        displayOrder: 5,
      },
      {
        id: 'milestone-1998',
        year: '1998',
        description:
          'Maddys introduces industry categories and digital advertising awards for the first time in South India, recognizing innovation in new and emerging media formats.',
        displayOrder: 6,
      },
      {
        id: 'milestone-2006',
        year: '2006',
        description:
          'PGDAM celebrates its 10th anniversary, producing over 1000 advertising professionals across 10 years. The curriculum is revamped and upgraded with latest industry modules.',
        displayOrder: 7,
      },
    ],
    statement: 'Grown stronger.',
  },

  // Names, tenures and organisations transcribed from the supplied president archive.
  // Portraits live in /images/about/presidents/<id>.png (247 × 163 exports).
  pastPresidents: {
    sectionId: 'past-presidents',
    heading: 'Past Presidents',
    headingLines: [{ segments: [{ text: 'PAST' }, { text: 'PRESIDENTS', emphasis: 'outline-highlight' }] }],
    countLabel: '45+ Past Presidents',
    presidents: ([
      ['s-balasubramanian', 'S Balasubramanian', 'Dinamalar', 2023, 2025],
      ['paul-anthony', 'Paul Anthony', 'Luminas India Associates', 2021, 2023],
      ['p-shree-prakash', 'P Shree Prakash', 'Feswa', 2020, 2021],
      ['mm-charly', 'M. M. Charly', 'Asianet', 2018, 2020],
      ['k-anbuchezhian', 'K. Anbuchezhian', 'L & K Saatchi & Saatchi', 2016, 2018],
      ['kr-skandaraaj', 'K.R. Skandaraaj', 'Sovereign Media Marketing', 2014, 2016],
      ['m-karthic', 'M. Karthic', 'Elegant Publicities', 2012, 2014],
      ['p-subramanian', 'P. Subramanian', 'Ogilvy & Mather', 2010, 2012],
      ['r-seshadri', 'R. Seshadri', 'Anugrah Madison', 2008, 2010],
      ['ranju-kumar-mohan', 'Ranju Kumar Mohan', 'Henkel India Ltd', 2006, 2008],
      ['minitha-saxena', 'Minitha Saxena', 'Interface', 2005, 2006],
      ['v-kalidas', 'V Kalidas', 'The Hindu', 2003, 2005],
      ['er-sreevatsa', 'ER Sreevatsa', 'Srichakra', 2001, 2003],
      ['vijay-xavier', 'Vijay Xavier', 'Lintas', 2000, 2001],
      ['jagannath-ramaswamy', 'Jagannath Ramaswamy', 'Profad', 1998, 2000],
      ['u-jayraj-rau', 'U Jayraj Rau', 'Hindustan Thompson', 1997, 1998],
      ['cd-harish', 'CD Harish', 'Ravi Publicity', 1995, 1997],
      ['rv-rajan', 'RV Rajan', 'Anugrah', 1993, 1995],
      ['ka-srinivasan', 'KA Srinivasan', 'Excel', 1992, 1993],
      ['gn-srikanth', 'GN Srikanth', 'Profad', 1991, 1992],
      ['r-krishnamurthy', 'R Krishnamurthy', 'Eenadu', 1989, 1991],
      ['srinivasan-k-swamy', 'Srinivasan K Swamy', 'R K Swamy', 1988, 1989],
      ['tk-rajagopal', 'TK Rajagopal', 'Deccan Herald', 1987, 1988],
      ['r-anand', 'R Anand', 'India Today', 1986, 1987],
      ['vs-chandrasekhar', 'VS Chandrasekhar', 'O&M', 1985, 1986],
      ['sk-chatterjee', 'SK Chatterjee', 'Clarion', 1984, 1985],
      ['r-narasimhan', 'R Narasimhan', 'MAA', 1983, 1984],
      ['ts-nagarajan', 'TS Nagarajan', 'Camra', 1982, 1983],
      ['kk-nanu', 'KK Nanu', 'Indian Oil', 1977, 1980],
      ['thomas-maliakkal', 'Thomas Maliakkal', 'AD Guild', 1974, 1977],
      ['k-ramabhadran', 'K Ramabhadran', 'Moulis', 1973, 1974],
      ['gyan-haksar', 'Gyan Haksar', 'Easun Engg. Co.', 1972, 1973],
      ['anshu-banerjee', 'Anshu Banerjee', 'OBM', 1971, 1972],
      ['s-ganapathy', 'S Ganapathy', 'Efficient Publicities', 1970, 1971],
      ['bhattacharya', 'Bhattacharya', 'TTK & Co.', 1969, 1970],
      ['sr-ayer', 'SR Ayer', 'S H Benson', 1968, 1969],
      ['umesh-rao', 'Umesh Rao', 'JWT', 1965, 1968],
      ['cgk-reddy', 'CGK Reddy', 'The Hindu', 1964, 1965],
      ['s-radhakrishna', 'S Radhakrishna', 'Amrutanjan', 1963, 1964],
      ['rk-swamy', 'RK Swamy', 'JWT', 1961, 1963],
      ['pn-srinivasan', 'PN Srinivasan', 'Press Representative', 1960, 1961],
      ['kg-lakshminarayanan', 'KG Lakshminarayanan', 'Criterion', 1959, 1960],
      ['k-jayaraman', 'K Jayaraman', 'Madras Advertising Co.', 1958, 1959],
      ['s-parthasarathy', 'S Parthasarathy', 'The Hindu', 1957, 1958],
      ['g-venkatachari', 'G Venkatachari', 'Easterns', 1956, 1957],
    ] as [string, string, string, number, number][]).map(([id, name, organisation, tenureStart, tenureEnd], index) => ({
      id,
      name,
      organisation,
      imageUrl: `/images/about/presidents/${id}.png`,
      imageAlt: `Portrait of ${name}`,
      tenureStart,
      tenureEnd,
      displayOrder: index + 1,
      isPublished: true,
    })),
  },

  executiveCommittee,

  facilities: {
    sectionId: 'our-facilities',
    heading: 'Our Facilities',
    headingLines: [{ segments: [{ text: 'OUR' }, { text: 'FACILITIES', emphasis: 'outline-highlight' }] }],
    title: 'The Hub: Where Visionaries Converge & Possibilities Multiply.',
    intro: [
      'Welcome to The HUB, a dynamic coworking space in T. Nagar that blends the legacy of Ad Club Madras with the pulse of modern enterprise. Designed for thinkers, creators, and changemakers, this is more than just a venue — it is a launchpad for ideas, collaboration, and growth.',
      'Whether you are hosting a business pitch, a client presentation, a strategic seminar, or a creative workshop, the space adapts to your ambition. With a longstanding heritage of nurturing advertising excellence, The HUB now opens its doors to a new generation of professionals seeking an inspiring and accessible coworking space in Chennai.',
    ],
    whyChoose: {
      heading: 'Why choose the HUB?',
      tagline: 'Coworking & Event Venue / T. Nagar',
      features: [
        { title: 'Legacy with vision', description: 'Backed by one of India’s earliest and most respected advertising communities.' },
        { title: 'Inclusive & evolved', description: 'Open to both members and non-members, encouraging wider collaboration.' },
        { title: 'Dynamic programming', description: 'Ideal for talks, debates, presentations, meetings, and industry networking.' },
        { title: 'Affordable excellence', description: 'A premium-feel venue in T. Nagar without the premium rental barrier.' },
      ],
    },
    amenities: {
      heading: 'Facilities that empower',
      intro: 'The HUB coworking space offers a thoughtfully curated environment for:',
      items: ['Open Discussions & Business Pitches', 'Client Meetings & Forums', 'Delegate & Staff Presentations', 'Seminars | Workshops'],
    },
    tariff: {
      heading: 'Venue Tariff & Booking Details',
      columns: ['Day', 'Member', 'Non-member'],
      rows: [
        { label: 'Monday–Friday (Full Day)', member: '₹3,250 + GST', nonMember: '₹4,250 + GST' },
        { label: 'Saturday (Full Day)', member: '₹3,750 + GST', nonMember: '₹4,750 + GST' },
        { label: 'Sunday & Public Holidays', member: '₹4,250 + GST', nonMember: '₹5,250 + GST' },
        { label: 'Projector Charges', member: '₹750 + GST', nonMember: '₹1,250 + GST' },
      ],
    },
    terms: {
      heading: 'Booking terms',
      items: [
        'Full-day booking timing: 9:30 AM to 5:30 PM',
        'Advance payment is required to confirm booking',
        'Half-day booking is charged at 60% of the full-day tariff',
        'Alcohol is strictly prohibited on the premises',
      ],
    },
    contact: {
      eyebrow: 'Contact details',
      heading: 'Book The HUB',
      description: 'Discover a coworking experience that is as ambitious as you are. Book The HUB and be part of a community that celebrates creativity, connection, and continuous evolution.',
      phone: '8248717152',
      email: 'admin@adclubmadras.com',
    },
  },

  legendaryJourney: {
    sectionId: 'legendary-journey',
    heading: 'Legendary Journey',
    headingLines: [{ segments: [{ text: 'LEGENDARY' }, { text: 'JOURNEY', emphasis: 'outline-highlight' }] }],
    intro:
      'On 18th February 1956, twenty creative minds gathered over cups of tea, and in that moment, they brewed Ad Club Madras. As the second-oldest advertising club in India, we’ve poured the emotion of Madras into advertising and set in motion Chennai’s iconic advertising story.',
    // Only 1956 has approved copy in the design; 1977 reuses the Remarkable Journey milestone.
    // TODO(content): captions and stories for 1970, 1980, 2000 and 65 YR from the Club.
    moments: [
      {
        id: 'moment-1956',
        label: '1956',
        outline: '19',
        solid: '56',
        caption: 'Inception',
        description:
          'It all started in 1956, when a group of passionate visionaries came together to create a space for advertising professionals in Madras. What began as a small initiative quickly grew into a vibrant hub for creativity, ideas, and collaboration.',
      },
      { id: 'moment-1970', label: '1970s', outline: '19', solid: '70',caption:'Building Momentum', description: 'Through the 1970s, Ad Club Madras became the go-to platform for seminars, conferences, and spirited discussions. We weren’t just following the industry, we were shaping it, setting benchmarks for how advertising could evolve in Chennai and beyond.' },
      {
        id: 'moment-1977',
        label: '1977',
        outline: '19',
        solid: '77',
        caption: 'The Birth of the MADDYs',
        description:
          'A defining moment came in 1977 with the launch of the MADDYs Awards. From that year onward, excellence in advertising had a stage in Chennai. Agencies, clients, and brand custodians found recognition here, and the MADDYs became the ultimate celebration of creativity.',
      },
      { id: 'moment-1980', label: '1980s-1990s', outline: '19', solid: '80', caption:'Expanding Horizons', description: 'The following decades saw us grow into more than just an awards body. We hosted events that sparked fresh thinking, built bridges between professionals, and brought members together through sports, cricket matches, bowling nights, and badminton rallies.' },
      { id: 'moment-2000', label: '2000s', outline: '20', solid: '00', caption:'A Modern Pulse', description: 'As advertising shifted into digital, Ad Club Madras kept pace. We embraced new formats, new voices, and new ideas, ensuring Chennai’s advertising story stayed relevant and future-ready.' },
      { id: 'moment-Today', label: '65 YR', outline: '65', solid: 'YR', caption:'Heritage Meets Innovation', description: 'With over 65 years behind us, Ad Club Madras continues to be a living legendary story, blending heritage with innovation, tradition with disruption, and Chennai’s unique spirit with global ambition.' },
    ],
  },
};
