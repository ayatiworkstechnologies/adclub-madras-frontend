import type { ContactPageContent } from '@/types/contact';

/**
 * Contact page. Office details, the map and the form fields are taken from the current site
 * (www.adclubmadras.com/contact, 14 Dec 2026); field labels and placeholders follow the approved
 * form design. The banner reuses the Gallery artwork until the Contact artwork is ready.
 */
const IMG = '/images/gallery';

export const contactContent: ContactPageContent = {
  banner: {
    eyebrow: 'Secretariat Office, Address & Enquiries',
    headingLines: ['Contact', 'Us.'],
    tagline: '',
    breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Contact' }],
    image: { src: `${IMG}/gallery-banner.png`, alt: '', width: 1440, height: 600 },
    mobileImage: { src: `${IMG}/gallery-mob.png`, alt: '', width: 420, height: 600 },
  },

  contact: {
    sectionId: 'contact',
    heading: 'Contact Us',
    headingLines: [{ segments: [{ text: 'CONTACT' }, { text: 'US', emphasis: 'outline-highlight' }] }],
    form: {
      fields: {
        name: { label: 'Name', placeholder: 'Enter Your Name' },
        company: { label: 'Company Name', placeholder: 'Enter Your Company Name' },
        email: { label: 'Email ID', placeholder: 'Enter Your Email' },
        phone: { label: 'Contact Number', placeholder: 'Enter Your Contact Number' },
        message: { label: 'Message', placeholder: 'Enter Your Message' },
      },
      submitLabel: 'Submit',
      successMessage: 'Thank you! We will get back to you soon.',
      errorMessage: 'Something went wrong. Please try again.',
    },
    office: {
      name: 'Advertising Club Madras',
      addressLines: ['57, Bazullah Road,', 'T. Nagar, Chennai – 600 017'],
      phones: ['8248717152', '044 - 42694778'],
      emails: ['admin@adclubmadras.com', 'advertisingclubmadras@gmail.com'],
      pan: 'AAAAA5944J',
      gst: '33AAAAA5944J1ZV',
    },
    mapEmbedUrl:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d7773.630971229051!2d80.22997817412154!3d13.047413913213534!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a526659e0fc5a8d%3A0x7e15da4d801abac8!2sAdvertising%20Club%20Madras!5e0!3m2!1sen!2sus!4v1749113955641!5m2!1sen!2sus',
    mapTitle: 'Map: Advertising Club Madras, 57 Bazullah Road, T. Nagar, Chennai',
  },
};
