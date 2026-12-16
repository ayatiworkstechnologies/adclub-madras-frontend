import type { LegalNav, LegalPageContent } from '@/types/legal';

/**
 * Legal pages. All copy is taken word for word from the current site (14 Dec 2026):
 * www.adclubmadras.com/privacy-policy, /terms-conditions and /refund-and-cancellation
 * (the old URLs redirect here, see next.config.ts). Each page has its own banner
 * (eyebrow, headline, tagline, desktop and mobile image).
 */
const IMG = '/images';

export const legalNav: LegalNav = {
  title: 'Policies',
  links: [
    { label: 'Privacy Policy', href: '/privacy-policy' },
    { label: 'Terms & Conditions', href: '/terms' },
    { label: 'Refund and Cancellation', href: '/refund-cancellation' },
  ],
};

export const privacyContent: LegalPageContent = {
  banner: {
    eyebrow: 'Privacy Policy',
    headingLines: ['Your Privacy', 'Matters.'],
    tagline: 'Your data, our\nresponsibility.',
    breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Privacy Policy' }],
    image: { src: `${IMG}/policy-banner.png`, alt: '', width: 1440, height: 600 },
    mobileImage: { src: `${IMG}/policy-mob.png`, alt: '', width: 420, height: 600 },
  },
  title: 'Privacy Policy',
  animation: 'blur-words',
  effectiveDate: { label: "Effective date", value: "13th March 2017" },
  sections: [
    {
      blocks: [
        { kind: 'p', text: "The Advertising Club Madras respects your privacy and recognizes the need to protect the personally identifiable information (any information by which you can be identified, such as name, address, e-mail, telephone number and any other personal information) you share with us. We would like to assure you that we follow appropriate standards when it comes to protecting your privacy on our website." },
        { kind: 'p', text: "In general, you can visit adclubmadras.com without telling us who you are or revealing any personal information about yourself. We track the Internet address of the domains from which people visit us and analyze this data for trends and statistics, but the individual user remains anonymous." },
        { kind: 'p', text: "Some of our web pages use “cookies” so that we can better serve you with customized information when you return to our site. Cookies are identifiers which a website can send to your browser to keep on your computer to facilitate your next visit to our site. You can set your browser to notify you when you are sent a cookie, giving you the option to decide whether or not to accept it. The information we collect and analyze is used to improve our service to you." },
        { kind: 'p', text: "There are times when we may collect personal information from you such as name, physical address or telephone number. It is our intent to inform you before we do that and to tell you what we intend to do with the information. Generally, if you have concern in providing certain personal information, then you may contact Advertising Club Madras & raise your concern so that we will try to give you an option of not to provide certain information, and in the future you will be able to “opt out” of certain uses of the information. If you choose not to provide the information we request, you can still visit Advertising Club Madras but you may be unable to access certain options, offers and services." },
        { kind: 'p', text: "Advertising Club Madras will not sell, trade or disclose to third parties any information derived from the registration for, or use of, any online service (including names and addresses) without the consent of the user or customer (except as required by subpoena, search warrant, or other legal process or in the case of imminent physical harm to the user or others). Advertising Club Madras will allow suppliers to access the information for purposes of confirming your registration and providing you with benefits you are entitled to." },
        { kind: 'p', text: "Advertising Club Madras will take appropriate steps to protect the information you share with us. We have implemented technology and security features and strict policy guidelines to safeguard the privacy of your personally identifiable information from unauthorized access and improper use or disclosure. Advertising Club Madras will continue to enhance it’s security procedures as new technology becomes available & affordable." },
        { kind: 'p', text: "If our privacy policy changes in the future, it will be posted here and a new effective date will be shown. You should access our privacy policy regularly to ensure you understand our current policies. If you have any concern please feel free to write to us with reference the privacy policy in your subject line. Advertising Club Madras will attempt to respond to all reasonable concerns or inquiries within seven business days of receipt." },
        { kind: 'p', text: "Thank you for using Advertising Club Madras." },
      ],
    },
  ],
};

export const termsContent: LegalPageContent = {
  banner: {
    eyebrow: 'Terms & Conditions',
    headingLines: ['Membership', 'Made Clear.'],
    mobileHeadingLines: ['Membership Made', 'Clear.'],
    tagline: 'Join with confidence.',
    breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Terms & Conditions' }],
    image: { src: `${IMG}/terms-banner.png`, alt: '', width: 1440, height: 600 },
    mobileImage: { src: `${IMG}/terms-mob.png`, alt: '', width: 420, height: 600 },
  },
  title: 'Terms & Conditions',
  animation: 'mask-lines',
  sections: [
    {
      blocks: [
        { kind: 'p', text: "Applications must be proposed and seconded by members, who must quote their membership number while affixing their signatures." },
        { kind: 'p', text: "Offline Applications must be accompanied by a crossed cheque or demand draft. Cheque/demand draft should be drawn in favour of “Advertising Club Madras” and should be payable at Chennai." },
        { kind: 'p', text: "Please insist on an official receipt and preserve the same with you." },
      ],
    },
    {
      heading: "Eligibility for Membership",
      blocks: [
        { kind: 'p', text: "An individual of good standing in the community, who has attained the age of 18 years, who believes in and subscribes to the object set forth in the Memorandum of Association of the club and who is professionally engaged in advertising, publicity and public relations, or who is directly concerned with the creation or placing of advertising and the purchasing or selling of space, print or time, and who fulfills all the terms and conditions laid down in these rules and regulations shall be eligible to become a Life Member." },
      ],
    },
    {
      heading: "Admission of Members",
      blocks: [
        { kind: 'p', text: "Every application for membership shall be placed before a meeting of the Managing Committee for its consideration. The Managing Committee reserves the right to accept or reject the application for membership without assigning any reason." },
      ],
    },
  ],
};

export const refundContent: LegalPageContent = {
  banner: {
    eyebrow: 'Refund and Cancellation',
    headingLines: ['Payments', 'Made Clear.'],
    mobileHeadingLines: ['Payments Made', 'Clear.'],
    tagline: 'Clear policies,\nfair resolutions.',
    breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Refund and Cancellation' }],
    image: { src: `${IMG}/refund-banner.png`, alt: '', width: 1440, height: 600 },
    mobileImage: { src: `${IMG}/refund-mob.png`, alt: '', width: 420, height: 600 },
  },
  title: 'Refund and Cancellation',
  animation: 'scrub-words',
  sections: [
    {
      blocks: [
        { kind: 'p', text: "If there are any duplicate transactions / payments done by the Members, the extra payment on request with valid documents refund may be done in next 15 working days by Advertising Club Madras." },
        { kind: 'p', text: "Amount on the member bill is as it shows, however due to any technical issue, typographical error or product information received from our backend services may vary. “Advertising Club Madras” will try to be accurate, however if you come across any difference in amounts on the Advertising Club Madras Website pre and post payment, we request you to contact us within 72 (Seventy Two) hours of having made your payment. “Advertising Club Madras” shall then refund the excessive amount within 10-15 business days of intimation if any through cheque or in case of payment paid by the member for membership is lesser than actual membership amount quoted in Advertising Club Madras website, then the member needs to pay the balance amount within 15 days in order to exercise their membership through cheque/cash. For Bills paid by Cash / Cheque / online transaction, the refunds will be done by Cheque. If the “Club” comes across any such difference in amounts, it has all the rights to rectify the same or cancel the payments." },
      ],
    },
    {
      heading: "Cancellation of Payments",
      blocks: [
        { kind: 'p', text: "Once a payment has been made online, Member will not be able to cancel it. For Refund and other issues, Members have to contact the “Advertising Club Madras” and settlements application shall be placed before a meeting of the Managing Committee for its consideration. The Managing Committee reserves the right to accept or reject the application for membership without assigning any reason." },
        { kind: 'p', text: "All Refund and Cancellation settlements will be made by the “Advertising Club Madras” based on the By-laws of the Club." },
      ],
    },
    {
      heading: "Our Contact",
      blocks: [
        { kind: 'links', text: "Please send any questions or comments (including all inquiries unrelated to copyright infringement) regarding this Site to:", links: [{ label: 'admin@adclubmadras.com', href: 'mailto:admin@adclubmadras.com' }, { label: 'advertisingclubmadras@gmail.com', href: 'mailto:advertisingclubmadras@gmail.com' }] },
        { kind: 'lines', lead: 'Our HELPDESK', text: '(Monday to Saturday – 9.30 am to 6.00 pm):', lines: [{ label: '+91 44 28141581', href: 'tel:+914428141581' }, { label: '+91 44 42694778', href: 'tel:+914442694778' }] },
      ],
    },
  ],
};
