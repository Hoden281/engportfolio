// Experience section on the home page (src/components/Experience.astro).
//
// To add a job: copy a block in `experience`, newest first. Only `title`, `org`
// and `points` are required; leave out anything you don't know yet.
// Use <strong>…</strong> in a point to bring out a number or name.
//
// John Deere NDA rule (see CLAUDE.md): high-level only, no figures beyond these.

export interface Job {
  title: string;
  org: string;
  place?: string;
  /** e.g. 'May – Aug 2026' */
  dates?: string;
  /** Adds a tag. 'incoming' = accepted but not started, 'current' = doing it now. */
  status?: 'incoming' | 'current';
  points: string[];
  /** Page with more detail */
  link?: string;
}

export const experienceIntro =
  'Mechanical Engineering student at Iowa State. I have worked on the test side of product engineering, and manufacturing is next.';

export const experience: Job[] = [
  {
    // TODO: add dates, place and the exact job title once Max confirms them.
    title: 'Manufacturing Engineering',
    org: 'John Deere',
    status: 'incoming',
    points: ['My second role with John Deere, this time in manufacturing engineering.'],
  },
  {
    title: 'Product Engineering Intern',
    org: 'John Deere',
    place: 'Waterloo, IA',
    dates: 'May – Aug 2026',
    points: [
      'Built Python tools that filter and modify <strong>~8,000 XML mapping items</strong>, saving <strong>~10 hours</strong> of manual engineering a week.',
      'Consolidated <strong>2,500 ECU test cases into 1,000</strong>, cutting redundant coverage by <strong>60%</strong>.',
      'Designed and ran custom ECU test cases on a Hardware-in-the-Loop system to validate new engine projects.',
      'Worked with a team of four engineers to trace test bench problems across signal, wiring and software.',
    ],
    link: '/experience',
  },
];

// Tag rows under the jobs. Add, remove or reorder freely.
export const skills: { label: string; items: string[] }[] = [
  { label: 'Fabrication', items: ['CNC mill', 'CNC lathe', '3D printing', 'Carbon fiber layup', 'Sheet metal', 'Woodworking'] },
  { label: 'Design', items: ['SolidWorks', 'Fusion 360', 'FEA', 'MATLAB', 'Manufacturing drawings'] },
  { label: 'Programming', items: ['Python', 'C/C++', 'Java', 'XML', 'OpenCV'] },
  { label: 'Testing', items: ['Hardware-in-the-Loop', 'ecu-test', 'Test automation', 'Bench power supplies'] },
];
