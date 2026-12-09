/**
 * PGDA programme page content, transcribed from the approved design
 * (Downloads/pgda.png, 1440 × 5980). Headline lines are arrays of segments;
 * `outline: true` marks the hollow italic word on its yellow block.
 */
export type HeadlineSegment = { text: string; outline?: boolean };
export type Headline = HeadlineSegment[][];

export const pgdamContent = {
  nav: {
    logo: { src: '/images/pgda/logo.svg', alt: 'PGDA', width: 128, height: 34 },
    links: [
      { label: 'About', href: '#about' },
      { label: 'Curriculum', href: '#curriculum' },
      { label: 'Faculty', href: '#faculty' },
      { label: 'Who Should Attend', href: '#who-should-attend' },
      { label: 'Admissions', href: '#admissions' },
    ],
    cta: { label: 'Apply Now', href: '#admissions' },
  },

  hero: {
    heading: 'If it doesn’t sell, it isn’t creative.',
    lines: [[{ text: 'IF IT' }, { text: 'DOESN’T', outline: true }], [{ text: 'SELL,' }], [{ text: 'IT ISN’T CREATIVE.' }]] as Headline,
    intro:
      'A contemporary, industry-immersed programme built for the next generation of creative directors, brand strategists and media leaders — taught by the people running Chennai’s agencies right now.',
    primaryCta: { label: 'Reserve Your Seat', href: '#admissions' },
    secondaryCta: { label: 'See The Curriculum', href: '#curriculum' },
    portrait: { src: '/images/pgda/ogilvy-card.png', alt: 'David Ogilvy', width: 346, height: 343 },
  },

  stats: [
    { value: '1956', label: 'Advertising Club Madras founded.' },
    { value: '1994', label: 'PGDA programme established' },
    { value: '25+', label: 'Classes · 2.5 hrs/day.' },
    { value: '2×100%', label: 'Full merit scholarships.' },
  ],

  about: {
    heading: 'Learn where industry actually meets the classroom.',
    lines: [[{ text: 'LEARN WHERE' }, { text: 'INDUSTRY', outline: true }], [{ text: 'THE ACTUALLY MEETS' }], [{ text: 'THE CLASSROOM.' }]] as Headline,
    body: [
      'Since 1994, the PGDA programme by Advertising Club Madras has been at the forefront of media education. Crafted and mentored by active agency heads, the curriculum bridges the gap between academic theory and high-impact commercial campaigns across both digital ecosystems and legacy media.',
      'Every module is taught by someone still doing the job — not a textbook author. That’s the whole premise.',
    ],
    note: ['- Three Decades', 'of Creative Leadership'],
    features: [
      { icon: '/images/pgda/icon-legacy.png', title: '70-year legacy', text: 'Established 1956, the pulse of South Indian communication.' },
      { icon: '/images/pgda/icon-guild.png', title: 'Industry guild credential', text: 'Recognised across top agency networks.' },
      { icon: '/images/pgda/icon-agency.png', title: 'Live agency interaction', text: 'Direct feedback from Creative Directors, Copy Chiefs & Planners.' },
      { icon: '/images/pgda/icon-placement.png', title: 'Career placement cell', text: 'Job notifications, portfolio reviews, alumni referrals.' },
    ],
  },

  industry: {
    heading: 'Learn with the industry — not behind it.',
    lines: [[{ text: 'LEARN' }, { text: 'WITH', outline: true }], [{ text: 'THE INDUSTRY — NOT' }], [{ text: 'BEHIND IT.' }]] as Headline,
    body: 'Our 360-degree curriculum integrates creative strategy, content design, media planning, and technological disruption — the same brief-to-billboard journey a real campaign takes.',
    image: { src: '/images/pgda/idea-bulb.png', alt: 'A glowing light bulb above crumpled paper ideas, a notepad and a pen', width: 428, height: 336 },
  },

  batch: {
    heading: 'What makes the 29th batch different.',
    lines: [[{ text: 'WHAT MAKES' }, { text: 'THE 29TH', outline: true }], [{ text: 'BATCH DIFFERENT.' }]] as Headline,
    facts: [
      { value: '40,000+tax', title: 'Course Investment', text: 'Exceptional ROI with direct agency access and placement support.' },
      { value: '25+', title: 'Rigorous Format', text: '2.5 hours per day of real case studies, live briefs & masterclasses.' },
      { value: '2×100%', title: 'Full Merit Scholarships', text: 'Awarded to exceptional applicants after portfolio review & interview.' },
      { value: '15', title: 'Working Industry Faculty', text: 'Agency founders, CEOs and creative directors teaching every module.' },
    ],
    // Tap a pillar to open it; the first is open by default.
    pillars: [
      {
        title: 'Enhanced Modern Curriculum.',
        text: 'Creative ideation, brand positioning, digital media performance, consumer psychology, AI tools in advertising, and omnichannel storytelling.',
        image: { src: '/images/pgda/books-illustration.png', alt: '', width: 146, height: 126 },
      },
      {
        title: 'Live Briefs & Practical Execution.',
        text: 'Work on real commercial briefs under active agency deadlines and build a job-ready portfolio evaluated by working Creative Directors.',
        image: { src: '/images/pgda/live.png', alt: '', width: 207, height: 138 },
      },
      {
        title: 'Learn From Industry Leaders.',
        text: 'Senior practitioners, agency founders and account planners bring real-world insight into every single module.',
        image: { src: '/images/pgda/learn.png', alt: '', width: 207, height: 138 },
      },
      {
        title: 'Internship & Hiring Pathways.',
        text: 'Access to internships and fast-tracked interviews with leading Chennai and national agencies, networks and hot-shops.',
        image: { src: '/images/pgda/internship.png', alt: '', width: 207, height: 138 },
      },
      {
        title: 'Interactive Weekend Workshops.',
        text: 'Brainstorming sprints, copywriting labs, visual design analysis and live pitching that mirror a real agency war room.',
        image: { src: '/images/pgda/interactive.png', alt: '', width: 207, height: 138 },
      },
      {
        title: 'Ad Club Madras Network.',
        text: 'Complimentary access to panel debates, award nights, industry roundtables and networking with working professionals.',
        image: { src: '/images/pgda/ad-club.png', alt: '', width: 207, height: 138 },
      },
    ] as { title: string; text: string; image?: { src: string; alt: string; width: number; height: number } }[],
  },

  execution: {
    heading: 'Theory is meaningless without execution.',
    lines: [[{ text: 'THEORY IS' }, { text: 'MEANINGLESS', outline: true }], [{ text: 'WITHOUT EXECUTION.' }]] as Headline,
    body: 'Every assignment in PGDA is designed to push your conceptual limits, critique your narrative structure, and refine your pitch deck in front of real client juries.',
    image: { src: '/images/pgda/theory-performer.png', alt: 'A fire performer breathing a plume of flame', width: 475, height: 319 },
  },

  curriculum: {
    heading: 'The complete advertising toolkit.',
    lines: [[{ text: 'THE' }, { text: 'COMPLETE', outline: true }], [{ text: 'ADVERTISING TOOLKIT.' }]] as Headline,
    body: 'Every assignment in PGDA is designed to push your conceptual limits, critique your narrative structure, and refine your pitch deck in front of real client juries.',
    note: '12 in-depth modules. One powerful journey — from insight to impact.',
    // Topics are draft copy for review: replace with the official PGDA syllabus.
    modules: [
      { title: 'Basics of Advertising', text: 'Marketing overview, agency fundamentals and ethics.', topics: ['What advertising is, and how it differs from marketing and sales', 'How an agency works: departments, roles and the workflow of a campaign', 'Client–agency relationships and how agencies are paid', 'Advertising ethics, ASCI codes and responsible communication', 'A short history of Indian and South Indian advertising'] },
      { title: 'Account Management', text: 'Agency structure, briefing and campaign planning.', topics: ['The account manager’s role as the bridge between client and agency', 'Writing a sharp client brief and turning it into a creative brief', 'Campaign planning, timelines and budgets', 'Presenting work and handling client feedback', 'Building long-term client relationships and growing accounts'] },
      { title: 'Creatives & Copywriting', text: 'Creative ideation, copy techniques and storytelling.', topics: ['From insight to big idea: ideation techniques that work', 'Writing headlines, body copy and taglines', 'Scripting for TV, radio and digital video', 'Storytelling and brand voice across formats', 'Art direction basics and how copy and visuals work together'] },
      { title: 'Brand Management', text: 'Brand strategy, consumer insights and positioning.', topics: ['What a brand is: positioning, personality and promise', 'Finding consumer insights that move people', 'Brand architecture and portfolio decisions', 'Building brand equity over time', 'Case studies of brand launches and repositioning'] },
      { title: 'Media Planning & Buying', text: 'Media landscape, selection and measurement.', topics: ['The media landscape: print, TV, radio, outdoor and digital', 'Audience research, reach, frequency and GRPs', 'Building a media plan and allocating budgets', 'Negotiating and buying media', 'Measuring results and optimising campaigns'] },
      { title: 'Digital & Social Media', text: 'Digital fundamentals, content and audience engagement.', topics: ['Digital marketing fundamentals: search, display and social', 'Content strategy and planning a social calendar', 'Platform playbooks: Instagram, YouTube, LinkedIn and more', 'Influencer marketing and community building', 'Performance metrics, analytics and reporting'] },
      { title: 'Public Relations', text: 'Media relations, crisis management and reputation.', topics: ['How PR differs from advertising, and where they meet', 'Media relations, press releases and pitching stories', 'Crisis communication and reputation management', 'Corporate communication and thought leadership', 'Measuring PR impact'] },
      { title: 'Market Research', text: 'Consumer behaviour, data analysis and insights.', topics: ['Why research matters to every campaign', 'Qualitative and quantitative methods', 'Designing surveys, focus groups and interviews', 'Understanding consumer behaviour', 'Turning data into insights a creative team can use'] },
      { title: 'Designing & Packaging', text: 'Design principles, typography and brand identity.', topics: ['Design principles: layout, hierarchy, colour and type', 'Building a visual brand identity', 'Packaging design and shelf impact', 'Working with designers and judging design', 'Print and digital file basics'] },
      { title: 'AI in Advertising', text: 'AI tools, ideation and ethical use.', topics: ['How AI is changing agency work', 'AI tools for research, ideation, copy and visuals', 'Prompting well and checking AI output', 'Ethics, copyright and disclosure', 'Hands-on exercises with current tools'] },
      { title: 'Production', text: 'Printing, photography and digital production.', topics: ['From approved script to finished film: the production process', 'Photography and video shoots: planning, budgets and crews', 'Print production and printing processes', 'Digital production for web and social', 'Working with production houses and vendors'] },
      { title: 'Experiential Marketing', text: 'Events, activations and brand experiences.', topics: ['What experiential marketing is and when to use it', 'Planning events, activations and roadshows', 'On-ground execution, logistics and safety', 'Integrating experiences with digital and social', 'Measuring the impact of brand experiences'] },
    ],
  },

  faculty: {
    heading: 'Learn from the people who shape the industry.',
    lines: [[{ text: 'LEARN FROM' }, { text: 'THE PEOPLE', outline: true }], [{ text: 'WHO SHAPE THE INDUSTRY.' }]] as Headline,
    // The design's line here was an internal note; this is placeholder copy until the Club supplies its own.
    body: 'Every mentor is a working leader from Chennai’s agencies, brands and media houses — the people you will one day pitch to.',
    // Names, roles and modules from the faculty sheet. Photos are the uploaded /images/pgda/faculty/Image-<n>.png (case-sensitive on the server);
    // a missing file shows the person’s initials.
    people: [
      { id: 'jagannath-ramaswamy', name: 'Jagannath Ramaswamy', role: 'Chief Mentor, Crystal Advertising', module: 'Basics of Advertising', photo: '/images/pgda/faculty/Image-1.png' },
      { id: 'p-subramanian', name: 'P. Subramanian', role: 'Vice President, OTS', module: 'Account Management', photo: '/images/pgda/faculty/Image-2.png' },
      { id: 'chockalingam-s', name: 'Chockalingam S', role: 'Co-founder & Director, OPN', module: 'Creative Management', photo: '/images/pgda/faculty/Image-3.png' },
      { id: 'suraj-salim', name: 'Suraj Salim', role: 'Co-founder & COO, Digitally Inspired Media', module: 'Social Media', photo: '/images/pgda/faculty/Image-4.png' },
      { id: 'l-v-navaneeth', name: 'L. V. Navaneeth', role: 'CEO, The Hindu Group', module: 'Media', photo: '/images/pgda/faculty/Image-5.png' },
      { id: 'ramkumar-singaram', name: 'Ramkumar Singaram', role: 'PR Consultant & Motivational Speaker', module: 'Public Relations', photo: '/images/pgda/faculty/Image-6.png' },
      { id: 'dr-anuradha-prasant', name: 'Dr. Anuradha Prasant', role: 'Independent Trainer', module: 'Soft Skills', photo: '/images/pgda/faculty/Image-7.png' },
      { id: 'k-anbuchezhian', name: 'K. Anbuchezhian', role: 'Brand Consultant', module: 'Brand Management', photo: '/images/pgda/faculty/Image-8.png' },
      { id: 'dr-narayanan', name: 'Dr. Narayanan', role: 'Senior General Manager Technical, Chromolar', module: 'Production', photo: '/images/pgda/faculty/Image-9.png' },
      { id: 'kavitha-b-srinivasan', name: 'Kavitha B. Srinivasan', role: 'Founder & CEO, Cosmos Communications', module: 'Media Planning', photo: '/images/pgda/faculty/Image-10.png' },
      { id: 'ravi-solo', name: 'Ravi Solo', role: 'CEO, Soloverse', module: 'Creatives & Copywriting', photo: '/images/pgda/faculty/Image-11.png' },
      { id: 'baatul-turab', name: 'Baatul Turab', role: 'Founder & Creative Director, The Raven Claw', module: 'Designing & Packaging', photo: '/images/pgda/faculty/Image-12.png' },
      { id: 'shree-prakash-p', name: 'Shree Prakash P', role: 'Founder, FESWA', module: 'Event Management', photo: '/images/pgda/faculty/Image-13.png' },
      { id: 'sivakumar-somanathan', name: 'Sivakumar Somanathan', role: 'Industry Faculty', module: 'Industry Practice', photo: '/images/pgda/faculty/Image-14.png' },
      { id: 'arabbhi', name: 'Arabbhi', role: 'Industry Faculty', module: 'Creative Practice', photo: '/images/pgda/faculty/Image-15.png' },
      { id: 'sumanth-kumar', name: 'Sumanth Kumar', role: 'Photography Faculty', module: 'Photography', photo: '/images/pgda/faculty/Image-16.png' },
    ],
  },

  audience: {
    heading: 'Are you ready to create?',
    lines: [[{ text: 'ARE YOU' }, { text: 'READY TO', outline: true }], [{ text: 'CREATE?' }]] as Headline,
    body: 'Whether you are initiating your career, shifting into brand communications, or driving your own venture, PGDA equips you with strategic clarity and creative muscle.',
    // The design repeats its first card three times; the second and third are proposed copy.
    groups: [
      {
        title: 'Final-Year Students & Fresh Graduates.',
        text: 'Ideal for graduates in Visual Communication, Media, Arts, Commerce, or Engineering aspiring to launch careers in advertising, digital firms, or production studios.',
      },
      { title: 'Working Professionals.', text: 'Executives in marketing, sales, media or design looking to upskill, specialise or move into agency roles.' },
      { title: 'Entrepreneurs & Career Switchers.', text: 'Founders and professionals from related fields who want to build brands and communicate them with confidence.' },
    ],
  },

  admissions: {
    heading: 'Make your idea matter.',
    lines: [[{ text: 'MAKE YOUR' }, { text: 'IDEA', outline: true }], [{ text: 'MATTER.' }]] as Headline,
    body: 'Secure your seat in South India’s premier advertising diploma programme. Take the definitive step from ambition to professional mastery.',
    enquiryLabel: 'For Enquires & Admissions',
    phone: { label: '+91 82487 17152', href: 'tel:+918248717152' },
    form: {
      title: 'Register Your Interest',
      fields: [
        { name: 'name', label: 'Full Name', type: 'text', autoComplete: 'name' },
        { name: 'mobile', label: 'Mobile Number', type: 'tel', autoComplete: 'tel' },
        { name: 'email', label: 'Email Address', type: 'email', autoComplete: 'email' },
      ],
      profileLabel: 'Select Your Profile',
      profiles: ['Final-year student / fresh graduate', 'Working professional', 'Entrepreneur / career switcher'],
      submit: 'Submit Enquiry',
    },
  },
};
