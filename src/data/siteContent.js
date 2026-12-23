/**
 * =============================================================================
 *  Trigyaans Tapowon — Content & Assets
 * =============================================================================
 *  ⚠️  Replace all sample assets (images + testimonials + faqs) with
 *      brand-approved content before launch.
 *
 *  Every export here is intentionally typed via JSDoc so editors
 *  (VS Code / WebStorm) autocomplete the shape when consumed.
 * =============================================================================
 */

/* -------------------------------------------------------------------------- */
/*  BRAND CONSTANTS                                                            */
/* -------------------------------------------------------------------------- */
export const BRAND = {
  name: 'Trigyaans Tapowon',
  shortName: 'Trigyaans',
  tagline: 'A Consciousness & Personal Development Programme',
  email: 'mmjtarasachin@gmail.com',
  location: 'Tumakuru, Karnataka, India',
  developer: 'Nandi Softech Solutions',
  website: 'https://nandisoftechsolutions.in',
};

/* -------------------------------------------------------------------------- */
/*  IMAGES                                                                     */
/* -------------------------------------------------------------------------- */

/**
 * @typedef {Object} BrandImages
 * @property {string} hero      – Hero / above-the-fold banner
 * @property {string} portrait  – Guide / founder portrait
 * @property {string} bowl      – Atmospheric / detail shot
 * @property {string} method    – Section background for "The Method"
 * @property {string} nature    – Calm nature / editorial image
 */

/**
 * ⚠️  SAMPLE ASSETS — replace with brand-approved photographs before launch.
 * @type {BrandImages}
 */
export const images = {
 hero:     '/images/hero.jpg',
  portrait: '/images/portrait.jpg',
  bowl:     'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=85',
  method:   '/images/method.png',
  nature:   'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1200&q=85',
};

/* -------------------------------------------------------------------------- */
/*  TESTIMONIALS                                                               */
/* -------------------------------------------------------------------------- */

/**
 * @typedef {Object} Testimonial
 * @property {string}  title        – Short headline of the story
 * @property {string}  duration     – Video duration (e.g. "2:14"); "0:00" = placeholder
 * @property {string}  description  – 1–2 line caption shown under the title
 * @property {string} [videoUrl]    – Optional hosted video URL (mp4 / Vimeo / YouTube)
 * @property {string} [thumbnail]   – Optional poster / preview image
 * @property {string} [name]        – Optional attributed name
 * @property {string} [role]        – Optional role / location (e.g. "Bangalore")
 */

/**
 * ⚠️  PLACEHOLDER TESTIMONIALS — replace with approved client videos + captions.
 * @type {Testimonial[]}
 */
export const testimonials = [
  {
    title: 'A personal journey',
    duration: '0:00',
    description: 'Add an approved client video and caption here.',
  },
  {
    title: 'Clarity and emotional balance',
    duration: '0:00',
    description: 'Add an approved client video and caption here.',
  },
  {
    title: 'Building a daily practice',
    duration: '0:00',
    description: 'Add an approved client video and caption here.',
  },
  {
    title: 'A change in perspective',
    duration: '0:00',
    description: 'Add an approved client video and caption here.',
  },
];

/* -------------------------------------------------------------------------- */
/*  FAQs                                                                       */
/* -------------------------------------------------------------------------- */

/**
 * @typedef {Object} Faq
 * @property {string} id        – Stable slug (used as accordion key)
 * @property {string} question  – The question text
 * @property {string} answer    – The answer text
 * @property {string} [category] – Optional grouping (e.g. "programme", "billing")
 */

/**
 * Structured FAQ objects — recommended for new code.
 * @type {Faq[]}
 */
export const faqItems = [
  {
    id: 'discovery-call',
    category: 'programme',
    question: 'What happens during the 45-minute discovery call?',
    answer:
      'You can share what has been recurring in your life, hear an overview of the Trigyaans Tapowon method, and discuss whether the programme may be a suitable personal-development fit.',
  },
  {
    id: 'no-enrolment',
    category: 'programme',
    question: 'Does the discovery call require me to enrol?',
    answer:
      'No. The call is an opportunity to understand the approach and decide whether you wish to explore it further.',
  },
  {
    id: 'daily-practice',
    category: 'programme',
    question: 'What does the daily practice involve?',
    answer:
      'The programme describes a guided daily practice. The exact routine and expectations should be explained during the discovery conversation.',
  },
  {
    id: 'medical-suitability',
    category: 'safety',
    question: 'Is this suitable for a serious physical illness?',
    answer:
      'Trigyaans Tapowon is not medical care and does not diagnose, treat, cure or prevent disease. Continue care with qualified medical professionals and never stop or delay prescribed treatment.',
  },
  {
    id: 'international',
    category: 'logistics',
    question: 'Can I participate from outside India?',
    answer:
      'Please contact the team to confirm current programme availability, time-zone arrangements and payment options.',
  },
  {
    id: 'outcomes',
    category: 'programme',
    question: 'What if I do not see the changes I hoped for?',
    answer:
      'Individual experiences differ. No particular outcome can be promised or guaranteed. Ask the team about programme expectations, support and refund terms before enrolling.',
  },
];

/**
 * Backwards-compatible tuple export `[[question, answer], ...]`.
 * Keeps existing code like `faqs.map(([q, a]) => ...)` working unchanged.
 * @type {[string, string][]}
 */
export const faqs = faqItems.map(({ question, answer }) => [question, answer]);