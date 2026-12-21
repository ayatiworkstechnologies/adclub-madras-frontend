/** Contact page content. Copy and details follow the current site (www.adclubmadras.com/contact). */

import type { PageBannerContent } from './about';
import type { HeadingLine } from './homepage';

export interface ContactSection {
  sectionId: string;
  heading: string;
  headingLines: HeadingLine[];
  form: {
    fields: {
      name: { label: string; placeholder: string };
      company: { label: string; placeholder: string };
      email: { label: string; placeholder: string };
      phone: { label: string; placeholder: string };
      message: { label: string; placeholder: string };
    };
    submitLabel: string;
    successMessage: string;
    errorMessage: string;
  };
  /** From the site settings; absent while the contact details are unpublished. */
  office?: {
    name: string;
    addressLines: string[];
    phones: string[];
    emails: string[];
    pan: string;
    gst: string;
  };
  /** Google Maps embed of the club. */
  mapEmbedUrl: string;
  mapTitle: string;
}

export interface ContactPageContent {
  banner: PageBannerContent;
  contact: ContactSection;
}
