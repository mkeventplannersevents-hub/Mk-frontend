import { SITE, SERVICES, STATS, FEATURES, STEPS } from './siteData.js';

/* =====================================================================
   HOW THE CHATBOT "LEARNS"
   Each question topic below is an "intent" with:
     - keywords : words or phrases a visitor might type
     - reply    : the answer, optional links, and follow-up buttons
   To teach it something new, copy one intent, change the id, keywords
   and reply, then add it to the INTENTS list.
   ===================================================================== */

const svc = (key) => SERVICES.find((s) => s.key === key);

const CONTACT_PAGE = { label: 'Get in touch with our team', to: '/contact' };
const TALK_TO_TEAM = { label: 'Talk to our team', to: '/contact' };

// Labels for the quick-reply buttons (the key is the intent id)
export const CHIP_LABELS = {
  services: 'Our services',
  events: 'Events',
  washrooms: 'Washrooms at rent',
  decoration: 'Decoration',
  others: 'Other services',
  catering: 'Catering and food',
  menu: 'See the menu',
  gallery: 'See the gallery',
  blog: 'Read the blog',
  booking: 'How to book',
  contact: 'Contact details',
  stats: 'Our experience',
  why_us: 'Why choose us',
  about_company: 'About us',
  handoff: 'Prices and packages',
};

export const MAIN_CHIPS = ['services', 'menu', 'gallery', 'booking', 'handoff', 'contact'];

export const WELCOME = {
  text:
    "Hello! I'm the MK Event Planners assistant. I can answer questions about our services, menu, gallery and how to book. For prices and availability, our team will help you directly.",
  chips: MAIN_CHIPS,
};

// Used for prices, availability, dates, payments and special requests
export const HANDOFF = {
  text:
    "I can't answer questions about prices, packages, availability, dates or special requests here, because they depend on your event. Please get in touch with our team and they will help you directly.",
  links: [CONTACT_PAGE],
  chips: ['booking', 'services', 'menu'],
};

export const FALLBACK = {
  text:
    "I'm not sure about that one. I can help with our services, menu, gallery and booking steps. For anything else, please get in touch with our team.",
  links: [CONTACT_PAGE],
  chips: MAIN_CHIPS,
};

/* ---------- Words that always send the visitor to the team ---------- */
const HANDOFF_WORDS = [
  'price', 'pricing', 'cost', 'charge', 'fee', 'fees', 'rate', 'quote', 'quotation', 'budget',
  'cheap', 'expensive', 'affordable', 'discount', 'deals', 'package', 'payment', 'payments', 'pay',
  'advance', 'deposit', 'refund', 'cancel', 'cancellation', 'installment', 'installments',
  'availability', 'halal', 'vegetarian', 'vegan', 'allergy', 'allergies',
  'qeemat', 'qimat', 'keemat', 'kitna', 'kitne', 'kharcha', 'paisa', 'paise', 'rupees', 'pkr', 'rs',
  // phrases
  'how much is', 'how much does', 'how much do', 'how much for', 'how much will', 'how much would',
  'how much cost', 'per head', 'per person', 'per plate', 'price list', 'rate list',
  'are you available', 'is it available', 'date available', 'available date', 'free date',
  'do you travel', 'which cities', 'outside the city', 'other city', 'other cities',
  'service area', 'service areas', 'special request', 'special diet', 'special offer',
  'any offer', 'any offers', 'special offers',
];

/* ---------- Topics the bot can answer ---------- */
export const INTENTS = [
  {
    id: 'stats',
    keywords: [
      'how many events', 'events completed', 'events done', 'how many clients', 'happy clients',
      'how many workers', 'how many staff', 'how many employees', 'guests served', 'experience',
      'years', 'how long', 'since when', 'established', 'track record', 'workers', 'staff',
      'employees', 'statistics', 'stats', 'numbers',
    ],
    reply: {
      text: `Here is a quick look at our work:\n${STATS.map((s) => `• ${s.value}${s.suffix} ${s.label}`).join('\n')}`,
      links: [{ label: 'About us', to: '/about' }],
      chips: ['why_us', 'gallery', 'booking'],
    },
  },
  {
    id: 'why_us',
    keywords: [
      'why choose', 'why should i', 'what makes you', 'why you', 'why mk', 'why us',
      'your strengths', 'what is special', 'hygiene', 'hygienic', 'punctual', 'on time',
      'trained staff', 'reliable', 'trust',
    ],
    reply: {
      text: `Here is what we focus on:\n${FEATURES.map((f) => `• ${f.title}: ${f.text}`).join('\n')}`,
      chips: ['stats', 'gallery', 'booking'],
    },
  },
  {
    id: 'capacity',
    keywords: [
      'how many guests', 'number of guests', 'guest', 'capacity', 'large event', 'big event',
      'small event', 'large events', 'small events', 'large wedding', 'people', 'crowd', 'mehmaan',
    ],
    reply: {
      text:
        'We handle events big and small, from family dinners to large weddings. Tell our team your guest count and they will confirm the details with you.',
      links: [TALK_TO_TEAM],
      chips: ['services', 'booking'],
    },
  },
  {
    id: 'booking',
    keywords: [
      'book', 'booked', 'booking', 'reserve', 'reservation', 'hire', 'order', 'how to book',
      'how do i book', 'how can i book', 'get started', 'plan my event', 'process',
      'how does it work', 'how it works', 'steps', 'next step', 'register',
    ],
    reply: {
      text: `Booking is simple:\n${STEPS.map((s, i) => `${i + 1}. ${s.title}: ${s.text}`).join('\n')}\n\nYou can send your request through our contact form. It opens WhatsApp with your details ready to send.`,
      links: [{ label: 'Open the contact form', to: '/contact' }],
      chips: ['services', 'menu', 'handoff'],
    },
  },
  {
    id: 'contact',
    keywords: [
      'contact', 'phone', 'number', 'call', 'email', 'mail', 'address', 'location', 'where are you',
      'where is your', 'office', 'visit', 'reach', 'whatsapp', 'timings', 'timing', 'hours',
      'opening hours', 'working hours', 'open', 'closed', 'raabta', 'landline', 'mobile',
    ],
    reply: {
      text: `You can reach us here:\n• Phone: ${SITE.phone}\n• Email: ${SITE.email}\n• Address: ${SITE.address}\n• ${SITE.hours}`,
      links: [
        { label: 'Open the contact page', to: '/contact' },
        { label: 'Call us', href: `tel:${SITE.phoneLink}` },
        { label: 'Chat on WhatsApp', href: `https://wa.me/${SITE.whatsapp}`, newTab: true },
      ],
      chips: ['booking', 'services'],
    },
  },
  {
    id: 'menu',
    keywords: ['menu', 'menus', 'menu card', 'menu book'],
    reply: {
      text: 'You can flip through our menu book on the Menu page, just like a real printed menu.',
      links: [{ label: 'View our menu', to: '/menu' }, { label: 'Build your own menu', to: '/menu/custom' }],
      chips: ['catering', 'booking'],
    },
  },
  {
    id: 'gallery',
    keywords: [
      'gallery', 'photos', 'photo', 'pictures', 'picture', 'images', 'pics', 'previous work',
      'past events', 'portfolio', 'samples', 'videos', 'video', 'work samples', 'tasveer', 'tasveeren',
    ],
    reply: {
      text: 'You can see photos of our weddings, food, decoration and events in the gallery.',
      links: [{ label: 'View the gallery', to: '/gallery' }],
      chips: ['services', 'booking'],
    },
  },
  {
    id: 'blog',
    keywords: ['blog', 'blogs', 'articles', 'article', 'tips', 'guide', 'guides', 'ideas', 'advice'],
    reply: {
      text: 'Our blog has practical tips on catering menus, decoration and planning your event.',
      links: [{ label: 'Read the blog', to: '/blog' }],
      chips: ['services', 'booking'],
    },
  },
  {
    id: 'about_company',
    keywords: [
      'about us', 'about mk', 'about the company', 'who is mk', 'who are mk', 'your company',
      'your story', 'company profile', 'history', 'owner', 'founder', 'mission', 'vision',
    ],
    reply: {
      text:
        'MK Event Planners is a full-service catering and event company. We cook fresh food, decorate venues, rent clean washroom units and manage the whole event from first call to final cleanup.',
      links: [{ label: 'Read our story', to: '/about' }],
      chips: ['stats', 'services', 'why_us'],
    },
  },
  {
    id: 'washrooms',
    keywords: [
      'washroom', 'restroom', 'toilet', 'portable', 'bathroom', 'lavatory', 'wash room',
      'rent', 'rental', 'renting', 'rented', 'on rent', 'for rent',
    ],
    reply: {
      text: `${svc('washrooms')?.text || 'We rent clean washroom units for events.'}\n\nTo arrange units for your event, please talk to our team.`,
      links: [TALK_TO_TEAM],
      chips: ['events', 'decoration', 'booking'],
    },
  },
  {
    id: 'decoration',
    keywords: [
      'decoration', 'decor', 'decorate', 'decorating', 'stage', 'flower', 'floral', 'light',
      'theme', 'styling', 'backdrop', 'centerpiece', 'sajawat', 'design',
    ],
    reply: {
      text: `${svc('decoration')?.text || 'We decorate venues for every kind of event.'}\n\nYou can see examples in our gallery.`,
      links: [{ label: 'View the gallery', to: '/gallery' }, TALK_TO_TEAM],
      chips: ['events', 'washrooms', 'booking'],
    },
  },
  {
    id: 'others',
    keywords: [
      'tent', 'furniture', 'sound system', 'sound and lighting', 'audio', 'chair', 'table', 'dj',
      'speaker', 'other services', 'others', 'anything else', 'extras', 'shamiana', 'equipment',
      'setup', 'set up',
    ],
    reply: {
      text: `${svc('others')?.text || 'We also arrange tents, furniture, sound and lighting.'}\n\nTell our team what you need for your event.`,
      links: [TALK_TO_TEAM],
      chips: ['events', 'decoration', 'washrooms'],
    },
  },
  {
    id: 'catering',
    keywords: [
      'catering', 'caterer', 'food', 'cook', 'cooking', 'cooked', 'chef', 'dishes', 'dish',
      'buffet', 'cuisine', 'meal', 'dinner', 'lunch', 'khana', 'taste', 'custom menu',
      'customize', 'customise',
    ],
    reply: {
      text:
        'Our chefs cook fresh food for your event, with custom menus for every taste and budget. We also handle the serving, so you can enjoy the day with your guests.',
      links: [{ label: 'View our menu', to: '/menu' }, TALK_TO_TEAM],
      chips: ['menu', 'events', 'booking'],
    },
  },
  {
    id: 'events',
    keywords: [
      'event', 'wedding', 'shadi', 'mehndi', 'engagement', 'birthday', 'corporate', 'party',
      'function', 'walima', 'barat', 'reception', 'dawat', 'gathering', 'celebration',
    ],
    reply: {
      text: `${svc('events')?.text || 'We plan and cater weddings, corporate dinners and family gatherings.'}\n\nTo plan yours, get in touch with our team.`,
      links: [TALK_TO_TEAM],
      chips: ['catering', 'decoration', 'washrooms'],
    },
  },
  {
    id: 'services',
    keywords: [
      'services', 'service', 'what do you do', 'what do you offer', 'offer', 'provide',
      'what can you do', 'help with', 'what do you have',
    ],
    reply: {
      text: `We offer these services:\n${SERVICES.map((s) => `• ${s.title}`).join('\n')}\n\nTap one below to learn more.`,
      chips: ['events', 'washrooms', 'decoration', 'others'],
    },
  },
  // Social replies are only used when nothing else matches
  {
    id: 'greeting',
    social: true,
    keywords: [
      'hi', 'hello', 'hey', 'salam', 'assalam', 'aoa', 'good morning', 'good evening', 'good afternoon', 'hola',
    ],
    reply: {
      text: 'Hello! How can I help you today? You can ask about our services, menu, gallery or how to book.',
      chips: MAIN_CHIPS,
    },
  },
  {
    id: 'thanks',
    social: true,
    keywords: ['thanks', 'thank you', 'thankyou', 'thx', 'shukriya', 'shukria', 'jazakallah'],
    reply: { text: "You're welcome! Is there anything else I can help you with?", chips: MAIN_CHIPS },
  },
  {
    id: 'bye',
    social: true,
    keywords: ['bye', 'goodbye', 'see you', 'allah hafiz', 'khuda hafiz'],
    reply: { text: 'Thank you for visiting MK Event Planners. Have a lovely day!' },
  },
  {
    id: 'bot',
    social: true,
    keywords: ['who are you', 'are you a bot', 'are you human', 'your name', 'what are you'],
    reply: {
      text:
        "I'm the MK Event Planners virtual assistant. I answer common questions about our services and website, and our team handles everything else.",
      chips: MAIN_CHIPS,
    },
  },
];

/* ---------- Matching logic ---------- */
const normalize = (s) =>
  s.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();

// Phrases score 2, single words score 1.
// Short words (4 letters or less) must match exactly (or with an "s") so
// that "tent" does not match "tentative". Longer words match their endings
// too, so "wedding" also matches "weddings".
function score(keywords, norm, tokens) {
  const padded = ` ${norm} `;
  let total = 0;
  for (const kw of keywords) {
    if (kw.includes(' ')) {
      if (padded.includes(` ${kw}`)) total += 2;
    } else if (kw.length <= 4) {
      if (tokens.some((t) => t === kw || t === `${kw}s`)) total += 1;
    } else if (tokens.some((t) => t.startsWith(kw))) {
      total += 1;
    }
  }
  return total;
}

export function getReply(text) {
  const norm = normalize(text);
  if (!norm) return FALLBACK;
  const tokens = norm.split(' ');

  // 1. Prices, availability and similar always go to the team
  if (score(HANDOFF_WORDS, norm, tokens) > 0) return HANDOFF;

  // 2. Best matching topic
  let best = null;
  let bestScore = 0;
  for (const intent of INTENTS.filter((i) => !i.social)) {
    const s = score(intent.keywords, norm, tokens);
    if (s > bestScore) {
      best = intent;
      bestScore = s;
    }
  }
  if (best) return best.reply;

  // 3. Greetings, thanks and goodbyes
  for (const intent of INTENTS.filter((i) => i.social)) {
    if (score(intent.keywords, norm, tokens) > 0) return intent.reply;
  }

  return FALLBACK;
}

// Used by the quick-reply buttons
export function replyForId(id) {
  if (id === 'handoff') return HANDOFF;
  return INTENTS.find((i) => i.id === id)?.reply || FALLBACK;
}