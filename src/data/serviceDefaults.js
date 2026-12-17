// Page names and starter content for each service page.
// The starter content only appears the first time you open a page in the
// admin panel. Edit it there and click Save.

export const SERVICE_META = {
  events: { label: 'Events', sidebar: 'Events Page' },
  washrooms: { label: 'Washrooms at Rent', sidebar: 'Washrooms Page' },
  decoration: { label: 'Decoration', sidebar: 'Decoration Page' },
  others: { label: 'Others', sidebar: 'Others Page' },
};

export const SERVICE_DEFAULTS = {
  events: {
    title: 'Events',
    intro: 'Weddings, mehndi, corporate dinners and family gatherings, planned and served with care.',
    overview:
      'We plan and cater weddings, mehndi, corporate dinners and family gatherings. Our team looks after the food, the decoration, the seating and the service, so you can spend the day with your guests.\n\n## What we take care of\n\n- Menu planning and fresh cooking\n- Venue decoration and table setup\n- Trained serving staff\n- Cleanup after the event',
    offeringsHeading: 'Events we plan and cater',
    offerings: [
      { title: 'Weddings', text: 'Reception and walima dinners with full catering, decoration and service.' },
      { title: 'Mehndi and engagement', text: 'Colorful, lively setups with food for family and friends.' },
      { title: 'Corporate dinners', text: 'Professional service for company dinners, meetings and launches.' },
      { title: 'Family functions', text: 'Birthdays and gatherings, big or small, handled from start to finish.' },
    ],
    points: [
      'Planning and catering from one team',
      'Custom menus for every taste and budget',
      'Trained, polite service staff',
      'Setup and cleanup handled by us',
    ],
    faqs: [
      {
        question: 'How early should I contact you?',
        answer: 'As early as you can. Share your date, guest count and the kind of event, and our team will confirm the details with you.',
      },
      {
        question: 'Can I customise the menu?',
        answer: 'Yes. We create custom menus for every taste and budget. You can also look at our menu book for ideas.',
      },
      {
        question: 'Do you also provide decoration and washrooms?',
        answer: 'Yes. We can arrange decoration and rental washroom units together with your catering, so one team handles everything.',
      },
      {
        question: 'How much does an event cost?',
        answer: 'The price depends on your date, guest count, menu and setup. Please get in touch with our team for a clear quote.',
      },
    ],
  },

  washrooms: {
    title: 'Washrooms at Rent',
    intro: 'Clean, well-maintained portable washroom units, delivered, set up and serviced for your venue.',
    overview:
      'Outdoor venues, tents and open grounds often have no washrooms for guests. We rent clean portable units and take care of the delivery, setup and servicing, so your guests are comfortable from the first hour to the last.\n\n## Good to know\n\n- Units are delivered and set up before your guests arrive\n- We service the units for your event\n- Suitable for weddings, outdoor functions and large gatherings',
    offeringsHeading: 'What you get',
    offerings: [
      { title: 'Clean, ready units', text: 'Every unit is cleaned and checked before it is delivered.' },
      { title: 'Delivery and setup', text: 'We bring the units to your venue and set them up in a convenient place.' },
      { title: 'Servicing for your event', text: 'Units are serviced for your venue so they stay clean for your guests.' },
      { title: 'Separate units for men and women', text: 'Ask us about separate units for larger events.' },
    ],
    points: [
      'Clean and hygienic units',
      'Delivered, set up and serviced by our team',
      'Suitable for outdoor and large events',
      'Can be booked together with catering and decoration',
    ],
    faqs: [
      {
        question: 'How many washrooms will I need?',
        answer: 'It depends on your guest count and how long the event lasts. Tell our team and they will suggest the right number.',
      },
      {
        question: 'Do you service the units during the event?',
        answer: 'Yes. Units are delivered, set up and serviced for your venue.',
      },
      {
        question: 'Can I book washrooms together with catering?',
        answer: 'Yes. We can arrange washrooms together with catering and decoration for the same event.',
      },
      {
        question: 'How much does it cost to rent?',
        answer: 'The price depends on the number of units, your venue and the length of the event. Please get in touch with our team for a quote.',
      },
    ],
  },

  decoration: {
    title: 'Decoration',
    intro: 'Stage, floral, lighting and table styling that turns your venue into the event you pictured.',
    overview: '',
    offeringsHeading: 'What we offer',
    offerings: [],
    points: [],
    faqs: [],
  },

  others: {
    title: 'Others',
    intro: 'Tents, furniture, sound, lighting and more. Tell us what you need and we will arrange it.',
    overview: '',
    offeringsHeading: 'What we offer',
    offerings: [],
    points: [],
    faqs: [],
  },
};