// One place for personal details used across the site.
import type { ThemeId } from './themes';

export const site = {
  name: 'Max Hoden',
  title: 'Max Hoden | Mechanical Engineering',
  description:
    'Mechanical Engineering student at Iowa State University. Combat robotics manufacturing lead, John Deere product engineering intern, and builder of automated machines.',
  tagline: 'Mechanical Engineering @ Iowa State',
  // Shown under the name in the header on every page (short form on phones).
  degree: 'B.S. Mechanical Engineering · Iowa State University',
  degreeShort: 'Mechanical Eng. · Iowa State',
  // Project shown full-screen at the top of the home page (its file name in src/content/projects).
  featuredProject: 'corn-cobbler',
  // Color scheme for the whole site; see src/data/themes.ts.
  theme: 'midnight' as ThemeId,
  intro: 'I design, build, and test machines, from combat robots to automated test systems.',
  resumeUrl: '/resume.pdf',
  // Email is split so the full address never appears in the page source.
  email: { user: 'mhoden', domain: 'iastate.edu' },
  linkedin: 'https://www.linkedin.com/in/max-hoden-397435356',
  github: 'https://github.com/Hoden281',
};
