import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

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
    stats: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
    problem: z.string().optional(),
    // Exploded-view frames: public/media/<dir>/frame_0001.webp ... frame_NNNN.webp
    sequence: z
      .object({
        dir: z.string(),
        frames: z.number().int().positive(),
        ext: z.string().default('webp'),
      })
      .optional(),
    // Callouts shown alongside the exploded view, in assembly order
    parts: z.array(z.object({ name: z.string(), detail: z.string() })).default([]),
    video: z
      .object({ src: z.string(), poster: z.string().optional(), caption: z.string().default('') })
      .optional(),
    gallery: z
      .array(z.object({ src: z.string(), alt: z.string(), caption: z.string().default('') }))
      .default([]),
  }),
});

export const collections = { projects };
