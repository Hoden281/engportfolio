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
  // Project shown full-screen on the home page, below the intro (its file name in src/content/projects).
  featuredProject: 'corn-cobbler',
  // Color scheme for the whole site; see src/data/themes.ts.
  theme: 'midnight' as ThemeId,
  // ---------- Home page intro (src/components/PrinterIntro.astro) ----------
  hello: {
    title: 'Hello,\nI am Max.',
    line: 'Mechanical Engineering at Iowa State University',
    cue: 'Scroll to start the print',
  },
  // The arm the printer makes. Built from TheRobotStudio's open-source files, so keep the credit.
  arm: {
    name: 'SO-100 robot arm',
    title: 'Printed, built, and working.',
    text: 'This is the SO-100, a robot arm driven by six servos. I printed the parts, put it together, and got it running.',
    credit: 'Open-source design by',
    source: 'TheRobotStudio',
    sourceUrl: 'https://github.com/TheRobotStudio/SO-ARM100',
  },
  about: {
    eyebrow: 'Who I am',
    title: 'I like building machines that move.',
    text: [
      "I'm Max Hoden, a Mechanical Engineering student at Iowa State University and the school's Combat Robotics Lead.",
      'Most of what I know I picked up by building things in my free time: combat robots, a robot arm, automated machines. When I want to learn a new skill, I find a project that needs it.',
    ],
  },
  resumeUrl: '/resume.pdf',
  // Email is split so the full address never appears in the page source.
  email: { user: 'mhoden', domain: 'iastate.edu' },
  linkedin: 'https://www.linkedin.com/in/max-hoden-397435356',
  github: 'https://github.com/Hoden281',
};
