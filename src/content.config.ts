import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Numbered frames: public/media/<dir>/frame_0001.webp ... frame_NNNN.webp
const sequence = z.object({
  dir: z.string(),
  frames: z.number().int().positive(),
  ext: z.string().default('webp'),
});

const stat = z.object({ label: z.string(), value: z.string() });

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    // Short line under the title in the hero, e.g. "3 lb combat robot"
    tagline: z.string(),
    // One or two sentences for project cards and the overview
    summary: z.string(),
    // Lower numbers appear first on the home page
    order: z.number(),
    status: z.enum(['complete', 'in-progress', 'planned']).default('complete'),
    category: z.string(),
    date: z.string(),
    role: z.string(),
    tools: z.array(z.string()).default([]),
    // Hero/card image in public/, e.g. "/media/corn-cobbler/hero.webp"
    cover: z.string().optional(),
    coverAlt: z.string().default(''),
    // 'contain' for renders with a transparent background: the whole object is
    // shown on a themed stage. 'cover' (photos) fills and crops the frame.
    coverFit: z.enum(['cover', 'contain']).default('cover'),
    // Short silent loop (turntable render, mechanism animation) for the home page
    // hero when this is the featured project, e.g. "/media/corn-cobbler/hero.mp4".
    // Falls back to `cover`. Use `cover` as the poster frame.
    heroVideo: z.string().optional(),
    // First frame of heroVideo as a still (shown while loading and for reduced motion).
    // Hero videos should have a pure black background: the page blends black away
    // so the object sits on the site's own background in every color scheme.
    heroPoster: z.string().optional(),
    stats: z.array(stat).default([]),
    problem: z.string().optional(),
    // Exploded-view frames: public/media/<dir>/frame_0001.webp ... frame_NNNN.webp
    sequence: sequence.optional(),
    // Callouts shown alongside the exploded view, in assembly order
    parts: z.array(z.object({ name: z.string(), detail: z.string() })).default([]),
    // FEA study: two designs under the same load, played as a scroll-driven
    // load ramp. Every value and frame must come from the real simulation.
    fea: z
      .object({
        heading: z.string().default('Built to take the hit.'),
        intro: z.string().optional(),
        loadCase: z.string(),
        material: z.string(),
        // Mesh, constraints, software, in one line
        setup: z.string().optional(),
        // e.g. "Deformation shown at 20× scale"
        deformationScale: z.string().optional(),
        // Exactly two: the original design, then the redesign. Use the same
        // stat labels, in the same order, for both.
        designs: z
          .array(z.object({ label: z.string(), sequence: sequence.optional(), stats: z.array(stat).default([]) }))
          .length(2),
        takeaway: z.string().optional(),
      })
      .optional(),
    video: z
      .object({ src: z.string(), poster: z.string().optional(), caption: z.string().default('') })
      .optional(),
    gallery: z
      .array(z.object({ src: z.string(), alt: z.string(), caption: z.string().default('') }))
      .default([]),
  }),
});

export const collections = { projects };
