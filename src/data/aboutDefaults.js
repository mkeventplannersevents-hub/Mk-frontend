import { ABOUT, VALUES, TEAM, MILESTONES, STATS } from './siteData.js';

// What the About page shows until you save it for the first time in the admin panel.
// After that, everything comes from the database.
export const ABOUT_DEFAULTS = {
  title: 'About MK Event Planners',
  intro: 'Good food, great people and memorable moments, since day one.',
  stats: STATS,
  storyHeading: ABOUT.heading,
  storyParagraphs: ABOUT.story,
  storyPoints: ABOUT.points,
  mission: ABOUT.mission,
  vision: ABOUT.vision,
  values: VALUES,
  milestones: MILESTONES,
  heroUrl: '',
  story1Url: '',
  story2Url: '',
  team: TEAM.map((t) => ({ _id: t.name, name: t.name, role: t.role, imageUrl: t.src })),
};