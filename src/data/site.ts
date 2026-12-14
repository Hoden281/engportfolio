// One place for personal details used across the site.
import type { ThemeId } from './themes';

export const site = {
  name: 'Max Hoden',
  title: 'Max Hoden | Mechanical Engineering',
  description:
    'Mechanical Engineering student at Iowa State University. Combat Robotics Lead, John Deere product engineering intern, and builder of automated machines.',
  tagline: 'Mechanical Engineering @ Iowa State',
  // Shown under the name in the header on every page (short form on phones).
  degree: 'B.S. Mechanical Engineering · Iowa State University',
  degreeShort: 'Mechanical Eng. · Iowa State',
  // Project shown full-screen at the top of the home page (its file name in src/content/projects).
  featuredProject: 'corn-cobbler',
  // Color scheme for the whole site; see src/data/themes.ts.
  theme: 'midnight' as ThemeId,
  intro:
    "Hi, I'm Max Hoden, a Mechanical Engineering student at Iowa State University. I'm the Combat Robotics Lead at Iowa State, and I love learning new skills by working on projects in my free time. This portfolio is a detailed look at the work I'm most proud of.",
  resumeUrl: '/resume.pdf',
  // Email is split so the full address never appears in the page source.
  email: { user: 'mhoden', domain: 'iastate.edu' },
  linkedin: 'https://www.linkedin.com/in/max-hoden-397435356',
  github: 'https://github.com/Hoden281',
};
