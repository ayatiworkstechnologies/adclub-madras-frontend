import type { CommitteeMember, CommitteeYear, ExecutiveCommitteeSection, OfficeBearer } from '@/types/about';

/**
 * Executive Committee archive, transcribed from the Club's previous website
 * (one page per term). Names keep the archive's spelling; honorifics are
 * normalised to "Mr. " / "Ms. ". Newest term first.
 */

const m = (name: string, detail?: string): CommitteeMember => (detail ? { name, detail } : { name });
const b = (role: string, name: string, detail?: string): OfficeBearer => ({ role, ...m(name, detail) });
const names = (...list: string[]) => list.map((name) => m(name));

const year = (id: string, groups: Partial<Omit<CommitteeYear, 'id'>>): CommitteeYear => ({
  id,
  term: id,
  officeBearers: [],
  members: [],
  exOfficio: [],
  coOpted: [],
  advisors: [],
  ...groups,
});

const YEARS: CommitteeYear[] = [
  year('2025-2026', {
    officeBearers: [
      b('President', 'Mr. Suraj Salim'),
      b('Vice President', 'Mr. V. Umanath'),
      b('Secretary', 'Ms. Kavitha Srinivasan'),
      b('Jt. Secretary', 'Mr. Stalin Periasamy'),
      b('Treasurer', 'Mr. K. Murugan'),
    ],
    members: names('Mr. Chockalingam', 'Mr. John Justin', 'Mr. L V Navaneeth', 'Mr. Ramkumar Singaram', 'Mr. M. Ramalingam', 'Mr. Ravindran Solomon', 'Ms. Batul Turab', 'Mr. Rakesh', 'Mr. Siluvai Amalan', 'Mr. N. Upendran'),
    exOfficio: names('Mr. S. Balasubramanian'),
    coOpted: names('Mr. Paul Anthony', 'Mr. P. Shree Prakash', 'Mr. Charly M. M.', 'Mr. K. Anbuchezhian', 'Mr. M. Karthic', 'Mr. V. Saravanaa', 'Ms. Arabbhi Athreya'),
  }),
  year('2024-2025', {
    officeBearers: [
      b('President', 'Mr. S Balasubramanian'),
      b('Vice President', 'Mr. K. Murugan'),
      b('Secretary', 'Mr. Suraj Salim'),
      b('Jt. Secretary', 'Ms. Kavitha Srinivasan'),
      b('Treasurer', 'Mr. V. Umanath'),
    ],
    members: names('Mr. S Chockalingam', 'Mr. John Justin', 'Mr. L V Navaneeth', 'Mr. Ramkumar Singaram', 'Mr. Stalin Periasamy', 'Mr. K.V. Kathiravan', 'Mr. Siluvai Amalan', 'Mr. M. Ramalingam'),
    exOfficio: names('Mr. Paul Anthony'),
    coOpted: names('Mr. Karthic Moorthy', 'Mr. K. Anbuchezhian', 'Mr. M.M. Charly', 'Mr. P. Shree Prakash', 'Mr. Rakesh', 'Mr. N. Upendran', 'Ms. Batul Turab', 'Mr. Ravi Solomon', 'Ms. Misha', 'Ms. Shridevi'),
  }),
  year('2023-2024', {
    // The archive's office-bearer table is cut off after Jt. Secretary.
    officeBearers: [
      b('President', 'Mr. S Balasubramanian'),
      b('Vice President', 'Mr. K. Murugan'),
      b('Secretary', 'Mr. Suraj Salim'),
      b('Jt. Secretary', 'Ms. Kavitha Srinivasan'),
    ],
    members: names('Mr. S Chockalingam', 'Mr. John Justin', 'Mr. L V Navaneeth', 'Mr. Ramkumar Singaram', 'Mr. Stalin Periasamy', 'Mr. K.V. Kathiravan', 'Mr. Siluvai Amalan', 'Mr. M. Ramalingam'),
    exOfficio: names('Mr. Paul Anthony'),
    coOpted: names('Mr. P. Subramanian', 'Mr. Karthic Moorthy', 'Mr. K. Anbuchezhian', 'Mr. M.M. Charly', 'Mr. P. Shree Prakash', 'Mr. Rakesh', 'Mr. N. Upendran', 'Ms. Batul Turab', 'Mr. Ravi Solomon'),
  }),
  year('2022-2023', {
    officeBearers: [
      b('President', 'Mr. Paul Anthony'),
      b('Vice President', 'Mr. K. Murugan'),
      b('Secretary', 'Mr. S Balasubramanian'),
      b('Jt. Secretary', 'Ms. Kavitha Srinivasan'),
      b('Treasurer', 'Mr. S Chockalingam'),
    ],
    members: names('Mr. Suraj Salim', 'Mr. John Justin', 'Mr. V. Umanath', 'Mr. L V Navaneeth', 'Mr. Ramkumar Singaram', 'Mr. Stalin Periasamy', 'Mr. K.V. Kathiravan'),
    exOfficio: names('Mr. P. Shree Prakash'),
    coOpted: names('Mr. Jagannath Ramaswamy', 'Mr. P. Subramanian', 'Mr. Karthic Moorthy', 'Mr. K. Anbuchezhian', 'Mr. M.M. Charly', 'Mr. Siluvai Amalan', 'Mr. M. Ramalingam'),
  }),
  year('2021-2022', {
    officeBearers: [
      b('President', 'Mr. Paul Anthony'),
      b('Secretary', 'Mr. S. Balasubramanian'),
      b('Treasurer', 'Mr. S. Chockalingam'),
    ],
    members: names('Mr. Suraj Salim', 'Mr. John Justin', 'Mr. K. Murugan', 'Mr. V. Umanath', 'Mr. L V Navaneeth', 'Mr. Ramkumar Singaram', 'Mr. Stalin Periasamy', 'Mr. K.V. Kathiravan', 'Ms. Kavitha Srinivasan'),
    exOfficio: names('Mr. P. Shree Prakash'),
    coOpted: names('Mr. M.M. Charly', 'Mr. K. Anbuchezhian', 'Mr. Karthic Moorthy', 'Mr. P. Subramanian', 'Mr. Jagannath Ramaswamy'),
  }),
  year('2020-2021', {
    officeBearers: [
      b('President', 'Mr. Shree Prakash'),
      b('Secretary', 'Mr. Paul Anthony'),
      b('Treasurer', 'Mr. Balasubramanian'),
    ],
    members: names('Mr. Chockalingam', 'Mr. Suraj Salim', 'Mr. A. John Justin', 'Mr. Murugan K.', 'Mr. Venkatesh Natarajan', 'Mr. V. Umanath', 'Mr. J. Murugesan Raja', 'Ms. Sneha Walke', 'Mr. L.V. Navaneeth', 'Mr. Abhishek Deepak Shah'),
    exOfficio: names('Mr. Charly M M'),
    coOpted: names('Mr. K. Anbuchezhian', 'Mr. Karthic Moorthy', 'Mr. P. Subramanian', 'Mr. Jagannath Ramaswamy'),
  }),
  year('2019-2020', {
    officeBearers: [
      b('President', 'Mr. Charly M.M'),
      b('Secretary', 'Mr. Shree Prakash'),
      b('Treasurer', 'Mr. Paul Anthony'),
    ],
    members: names('Mr. Balasubramanian', 'Mr. John Justin', 'Mr. Chockalingam', 'Mr. Suraj Salim', 'Mr. Murugan K.', 'Mr. Venkatesh Natarajan', 'Mr. Umanath', 'Ms. Sneha Walke', 'Mr. J. Murugesan Raja'),
    exOfficio: names('Mr. K. Anbuchezhian'),
    coOpted: names('Mr. Karthic Moorthy', 'Mr. P. Subramanian', 'Mr. Jagannath Ramaswamy'),
  }),
  year('2018-2019', {
    officeBearers: [
      b('President', 'Mr. Charly M.M'),
      b('Secretary', 'Mr. Shree Prakash'),
      b('Treasurer', 'Mr. Paul Anthony'),
    ],
    members: names('Mr. Balasubramanian', 'Mr. John Justin', 'Mr. K. Murugan', 'Mr. Chockalingam', 'Mr. Suraj Salim', 'Mr. Venkatesh Natarajan', 'Mr. K.V. Kathiravan', 'Mr. V. Damodar', 'Mr. V. Umanath', 'Mr. J. Murugesan Raja', 'Ms. Sneha Walke'),
    exOfficio: names('Mr. K. Anbuchezhian'),
    coOpted: names('Mr. M. Karthic', 'Mr. P. Subramanian', 'Mr. Jagannath Ramaswamy'),
  }),
  year('2017-2018', {
    officeBearers: [
      b('President', 'Mr. K. Anbuchezhian'),
      b('Secretary', 'Mr. M.M. Charly'),
      b('Joint Secretary', 'Mr. Shree Prakash'),
      b('Treasurer', 'Mr. Paul'),
    ],
    members: names('Mr. Balasubramanian', 'Mr. Sujith Kumar', 'Mr. John Justin', 'Mr. Suraj Salim', 'Mr. Chockalingam', 'Mr. Ramkumar Singaram', 'Mr. Arvind', 'Mr. Rajendra Prasad', 'Mr. K. Murugan', 'Mr. Anand Moorthy', 'Mr. Venkatesh Natarajan'),
    coOpted: names('Mr. M. Karthic', 'Mr. P. Subramanian', 'Mr. Jagannath Ramaswamy'),
  }),
  year('2016-2017', {
    officeBearers: [
      b('President', 'Mr. K. Anbuchezhian'),
      b('Secretary', 'Mr. M.M. Charly'),
      b('Joint Secretary', 'Mr. Shree Prakash'),
      b('Treasurer', 'Mr. Pravin'),
    ],
    members: names('Mr. K.R. Skandaraaj', 'Mr. Balasubramanian', 'Mr. Arulvel', 'Mr. John Justin', 'Mr. Sujith Kumar', 'Mr. Ashok', 'Mr. Paul', 'Mr. Chockalingam', 'Mr. Suraj Salim'),
    coOpted: names('Mr. P. Subramanian', 'Mr. Jagannath Ramaswamy', 'Mr. M. Karthic'),
  }),
  year('2015-2016', {
    officeBearers: [
      b('President', 'Mr. K.R. Skandaraaj'),
      b('Vice President', 'Mr. P. Sivaprasad'),
      b('Secretary', 'Mr. Anbuchezhian'),
      b('Treasurer', 'Mr. M.M. Charly'),
    ],
    members: names('Mr. Suresh Srinivasan', 'Mr. Rajeev Nambiar', 'Mr. Ninan Thariyan', 'Mr. Shree Prakash', 'Mr. Balasubramanian', 'Mr. Arulvel', 'Mr. John Justin', 'Mr. Pravin Menon', 'Mr. Sujith Kumar'),
    exOfficio: names('Mr. M. Karthic'),
    coOpted: names('Mr. P. Subramanian', 'Mr. Jagannath Ramaswamy'),
  }),
  year('2014-2015', {
    officeBearers: [
      b('President', 'Mr. K.R. Skandaraaj'),
      b('Vice President', 'Mr. P. Sivaprasad'),
      b('Secretary', 'Mr. Anbuchezhian'),
      b('Joint Secretary', 'Mr. M.M. Charly'),
      b('Treasurer', 'Mr. Suresh Srinivasan'),
    ],
    members: names('Mr. Ninan Thariyan', 'Mr. Balasubramanian', 'Mr. Shree Prakash', 'Mr. Hari Ganesh', 'Mr. Rajeev Nambiar', 'Mr. Padmanabhan', 'Ms. Niharika'),
    exOfficio: names('Mr. M. Karthic'),
    coOpted: names('Mr. P. Subramanian', 'Mr. Jagannath Ramaswamy'),
  }),
  year('2013-2014', {
    officeBearers: [
      b('President', 'Mr. M. Karthic'),
      b('Vice President', 'Mr. Seshadri Iyer'),
      b('Secretary', 'Mr. K.R. Skandaraaj'),
      b('Joint Secretary', 'Mr. Anbu Chezhian'),
      b('Treasurer', 'Mr. P. Siva Prasad'),
    ],
    members: names('Mr. Rajeev Nambiar', 'Mr. Shuvadeep Nag', 'Mr. Suresh Srinivasan', 'Mr. M.M. Charly', 'Mr. Elango', 'Mr. Sai Sunil'),
    coOpted: names('Mr. P. Subramanian', 'Mr. Ninan Thariyan', 'Mr. Jagannath Ramaswamy'),
  }),
  year('2012-2013', {
    officeBearers: [
      b('President', 'Mr. M. Karthic'),
      b('Vice President', 'Mr. Seshadri Iyer'),
      b('Secretary', 'Mr. K.R. Skandaraaj'),
      b('Joint Secretary', 'Mr. Anbu Chezhian'),
      b('Treasurer', 'Mr. P. Siva Prasad'),
    ],
    members: names('Mr. Suresh Srinivasan', 'Ms. Kavitha Srinivasan', 'Mr. Rajeev Nambiar', 'Ms. Aro Taffline', 'Mr. Elango'),
    coOpted: names('Mr. P. Subramanian', 'Mr. R. Seshadri', 'Mr. Jagannath Ramaswamy'),
  }),
  year('2011-2012', {
    officeBearers: [
      b('President', 'Mr. P. Subramanian'),
      b('Vice President', 'Mr. Seshadri Iyer'),
      b('Secretary', 'Mr. Karthic Moorthy'),
      b('Joint Secretary', 'Mr. K.R. Skandaraaj'),
      b('Treasurer', 'Mr. P. Siva Prasad'),
      b('Immediate Past President', 'Mr. R. Seshadri'),
    ],
    members: names('Mr. Ninan Thariyan', 'Mr. M.M. Charly', 'Mr. Anbu Chezhian', 'Ms. Aro Taffline', 'Mr. Ilango'),
    coOpted: names('Mr. Suresh Srinivasan', 'Mr. Jagannath Ramaswamy'),
  }),
  year('2010-2011', {
    officeBearers: [
      b('President', 'Mr. P. Subramanian', 'Director – Client Service, Ogilvy & Mather'),
      b('Vice President', 'Mr. Seshadri Iyer', 'Vice President, Television 18'),
      b('Secretary', 'Mr. Karthic Moorthy', 'Executive Partner, Elegant Publicities'),
      b('Joint Secretary', 'Mr. K.R. Skandaraaj', 'Chief Operating Officer, Sovereign Media Marketing'),
      b('Treasurer', 'Mr. S. Sadhasivan', 'CEO, Layam Advertising'),
      b('Immediate Past President', 'Mr. R. Seshadri', 'Managing Director, Anugrah Madison Advertising P. Ltd'),
    ],
    members: [
      m('Mr. Ninan Thariyan', 'Asst. Vice President & Response Head, Bennett Coleman & Co.'),
      m('Mr. P. Siva Prasad', 'Vice President, Vikatan Group'),
      m('Ms. Sindhu Raghavan', 'Business Director, Group M Media India Pvt Ltd.'),
      m('Ms. Baagyalakshmi N', 'Director Sales – South, Out of Home Media (India) Pvt Ltd.'),
      m('Mr. N.J. Ramesh', 'Brand Services Director, LOWE'),
    ],
    coOpted: [m('Mr. V. Kalidas', 'Vice President (Advt), The Hindu'), m('Mr. Jagannath Ramaswamy', 'Head, Crystal')],
    advisors: [m('Mr. C.D. Harish', 'Chief Executive, Ravi Publicity Service')],
  }),
  year('2009-2010', {
    officeBearers: [
      b('President', 'Mr. R. Seshadri', 'Managing Director, Anugrah Madison Advertising P. Ltd'),
      b('Vice President', 'Mr. P. Subramanian', 'Director – Client Service, Ogilvy & Mather'),
      b('Secretary', 'Ms. Baagyalakshmi N', 'Director Sales – South, Out of Home Media (India) Pvt Ltd'),
      b('Joint Secretary', 'Mr. Karthic Moorthy', 'Executive Partner, Elegant Publicities'),
      b('Treasurer', 'Mr. S. Sadhasivan', 'CEO, Layam Advertising'),
    ],
    members: [
      m('Mr. Ninan Thariyan', 'Asst. Vice President & Response Head, Bennett Coleman & Co.'),
      m('Mr. Seshadri Iyer', 'Vice President, Television 18'),
      m('Mr. Vijay Jacob Parakkal', 'Sr. Vice President – South, Bates India Pvt Ltd'),
      m('Mr. L. V. Navneeth', 'Station Head, Radio One'),
      m('Mr. K. R. Skandraaj', 'Chief Operating Officer, Sovereign Media Marketing'),
      m('Mr. J. Janardhanan', 'General Manager, Rediffusion-Dentsu Young & Rubicam Pvt. Ltd.'),
    ],
    coOpted: [m('Mr. V. Kalidas', 'Vice President (Advt), The Hindu'), m('Mr. Jagannath Ramaswamy', 'Head, Crystal')],
    advisors: [
      m('Mr. C.D. Harish', 'Chief Executive, Ravi Publicity Service'),
      m('Mr. E. R. Sreevatsa', 'Managing Director, Srichakra Communications P. Ltd'),
      m('Mr. Vijay K Xavier', 'Associate Vice President, LOWE'),
    ],
  }),
  year('2008-2009', {
    officeBearers: [
      b('President', 'Mr. R. Seshadri', 'Managing Director, Anugrah Madison Advertising P. Ltd'),
      b('Vice President', 'Mr. P. Subramanian', 'Director – Client Service, Ogilvy & Mather'),
      b('Secretary', 'Mr. B.S. Raj Narain', 'Brand Portrait Consulting Pvt. Ltd.'),
      b('Joint Secretary', 'Mr. L.V. Navneeth', 'Station Head, Radio One'),
      b('Treasurer', 'Mr. S. Sadhasivan', 'CEO, Layam Advertising'),
      b('Immediate Past President', 'Mr. Ranju Kumar Mohan', 'Vice President, Henkel SPIC'),
    ],
    members: [
      m('Mr. Ninan Thariyan', 'Asst. Vice President & Response Head, Bennett Coleman & Co.'),
      m('Mr. Karthic Moorthy', 'Partner, Elegant Publicities'),
      m('Mr. Rajeev Nambiar', 'COO, Hello FM'),
      m('Mr. Prakash Dharmarajan', 'President, Ogilvy & Mather'),
      m('Ms. N. Baagyalakshmi', 'Director Sales – (South), OOH Media'),
      m('Mr. Seshadri Iyer', 'Vice President, Television 18'),
    ],
    coOpted: [
      m('Mr. V. Kalidas', 'Vice President (Advt), The Hindu'),
      m('Mr. E. R. Sreevatsa', 'Managing Director, Srichakra Communications P. Ltd'),
      m('Mr. Jagannath Ramaswamy', 'Head, Crystal'),
    ],
    advisors: [m('Mr. C.D. Harish', 'Chief Executive, Ravi Publicity Service'), m('Mr. Vijay K Xavier', 'Associate Vice President, LOWE')],
  }),
];

export const executiveCommittee: ExecutiveCommitteeSection = {
  sectionId: 'executive-committee',
  heading: 'Executive Committee',
  headingLines: [{ segments: [{ text: 'EXECUTIVE' }, { text: 'COMMITTEE', emphasis: 'outline-highlight' }] }],
  subheading: 'Executive Committee Members.',
  defaultYearId: '2025-2026',
  years: YEARS,
};
