// Edit everything about your business in this one file.

export const SITE = {
  name: 'MK Event Planners',
  phone: '+92 300 6160393',
  phoneLink: '+92 300 6160393',
  whatsapp: '+92 300 6160393', 
  email: 'mkeventplanners.events@gmail.com',
  address: 'Orchard scheme  Near ZTBL bank islamabad',
  hours: 'Open every day, 9:00 AM – 9:00 PM',
};

export const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Blog', to: '/blog' },
  { label: 'Services', to: '/services', dropdown: true },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Menu', to: '/menu' },
  { label: 'Contact', to: '/contact' },

];

export const SERVICES = [
  {
    key: 'Event Planning & Catering',
    title: 'Events',
    to: '/services/events',
    icon: 'party',
    text: 'Complete event planning and catering for weddings, mehndi functions, corporate dinners and family gatherings.',
  },
  {
    key: 'Portable Washroom Rentals',
    title: 'Washrooms at Rent',
    to: '/services/washrooms',
    icon: 'bath',
    text: 'Clean, well-maintained portable washrooms for weddings, outdoor events and private functions, with delivery and setup.',
  },
  {
    key: 'Wedding & Event Decoration',
    title: 'Decoration',
    to: '/services/decoration',
    icon: 'flower',
    text: 'Wedding stages, floral arrangements, entrance decoration, lighting and table setups to suit your occasion.',
  },
  {
    key: 'Event Equipment Rentals',
    title: 'Others',
    to: '/services/others',
    icon: 'sparkles',
    text: 'Tents, furniture, seating arrangements, sound systems and lighting for indoor and outdoor events.',
  },
];

export const STATS = [
  { icon: 'calendar', value: 500, suffix: '+', label: 'Events Completed' },
  { icon: 'users', value: 50, suffix: '+', label: 'Skilled Workers' },
  { icon: 'smile', value: 450, suffix: '+', label: 'Happy Clients' },
  { icon: 'award', value: 8, suffix: '+', label: 'Years of Experience' },
  { icon: 'plate', value: 100, suffix: 'K+', label: 'Guests Served' },
];

export const FEATURES = [
  { icon: 'chef', title: 'Fresh, Delicious Food', text: 'Every menu is cooked fresh by experienced chefs, with options for every taste and budget.' },
  { icon: 'shield', title: 'Clean and Hygienic', text: 'Strict hygiene standards in our kitchen, serving staff and rental washroom units.' },
  { icon: 'clock', title: 'Always On Time', text: 'We arrive early, set up properly and keep your event running on schedule.' },
  { icon: 'heart', title: 'Friendly, Trained Team', text: 'Polite, well-dressed staff who look after your guests like their own family.' },
];

export const STEPS = [
  { title: 'Tell us your plan', text: 'Share your date, guest count and the kind of event you want.' },
  { title: 'Get a clear quote', text: 'We suggest menus and services and send a transparent price.' },
  { title: 'We set everything up', text: 'Food, decoration, seating and washrooms ready before guests arrive.' },
  { title: 'You enjoy the day', text: 'Our team handles service and cleanup while you spend time with your people.' },
];

export const TESTIMONIALS = [
  { name: 'Ayesha R.', event: 'Wedding Reception', text: 'The food was the talk of the evening and the decoration matched exactly what we had imagined. Our guests are still praising it.' },
  { name: 'Usman K.', event: 'Corporate Dinner', text: 'Professional from the first call to the last plate. Service was quick and the team was very polite.' },
  { name: 'Hina S.', event: 'Family Function', text: 'We needed catering and washrooms for a big outdoor event. Everything arrived on time and was spotless.' },
];

export const GALLERY = [1, 2, 3, 4, 5, 6].map((n) => ({
  src: `/images/gallery-${n}.jpg`,
  alt: `MK Event Planners event photo ${n}`,
}));
// ---------- About page content (replace with your real text) ----------
export const ABOUT = {
  heading: 'A family of cooks, planners and decorators',
  story: [
    'MK Event Planners began with a simple idea: people should enjoy their own celebrations. Too many hosts spend the day worrying about food, seating and setup instead of their guests.',
    'Today we are a full-service catering and event company. We cook fresh food, decorate venues, rent clean washroom units and manage the whole event from first call to final cleanup.',
    'Every event, big or small, gets the same attention to detail.',
  ],
  points: [
    'Fresh food cooked by experienced chefs',
    'One team for catering, decoration and washrooms',
    'Clear quotes and on-time delivery',
  ],
  mission: 'To deliver delicious food and flawless service that turns every event into a memory worth keeping.',
  vision: 'To be the most trusted name for catering and event services in our region, known for quality and honesty.',
};

export const VALUES = [
  { icon: 'chef', title: 'Quality first', text: 'Fresh ingredients, careful cooking and proper presentation at every event.' },
  { icon: 'heart', title: 'Respect for guests', text: 'Warm, polite service for your family, friends and colleagues.' },
  { icon: 'shield', title: 'Honest pricing', text: 'A clear quote before we start. No hidden charges on the day.' },
  { icon: 'clock', title: 'Reliable timing', text: 'We arrive early, set up properly and serve on schedule.' },
];

export const TEAM = [
  { name: 'Founder Name', role: 'Founder and Head of Events', src: '/images/team-1.jpg' },
  { name: 'Chef Name', role: 'Head Chef', src: '/images/team-2.jpg' },
  { name: 'Manager Name', role: 'Operations Manager', src: '/images/team-3.jpg' },
  { name: 'Designer Name', role: 'Decoration Lead', src: '/images/team-4.jpg' },
];

export const MILESTONES = [
  { year: '2018', title: 'We started', text: 'Our first catering order, for a small family function.' },
  { year: '2020', title: 'Decoration added', text: 'We began offering stage, floral and lighting setups.' },
  { year: '2022', title: 'Washrooms at rent', text: 'Portable washroom units added for large outdoor events.' },
  { year: '2024', title: '500 events', text: 'We passed 500 completed events with a growing team.' },
];
