import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * PROJECTS: one folder per project: src/content/projects/<slug>/index.md
 * Put cover.(png|jpg|webp) and inline images next to index.md, then reference them
 * with relative paths (./cover.webp). Videos (Astro doesn't process them) go in
 * public/projects/<slug>/ and are referenced with absolute paths (/projects/<slug>/preview.webm).
 */
const projects = defineCollection({
  loader: glob({
    pattern: '*/index.md',
    base: './src/content/projects',
    generateId: ({ entry }) => entry.split('/')[0],
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** Where the card appears on the homepage. */
      section: z.enum(['current', 'shipped', 'tools']),
      /** Lower numbers come first within a section. */
      order: z.number().default(100),
      /** false = no card on the homepage at all (the page also stays hidden unless deepDivePublic). */
      listed: z.boolean().default(true),
      /** Full multi-section breakdown, or a compact archive page built from the card copy. */
      tier: z.enum(['deep-dive', 'archive']),
      /** Controls whether /projects/<slug> is generated. false = card only, no public page. */
      deepDivePublic: z.boolean().default(false),

      /** Filter group for the Shipped Titles chips. */
      category: z.enum(['unreal', 'unity', 'vr', 'tabletop', 'web', 'engine', 'tool']),
      tags: z
        .array(
          z.object({
            label: z.string(),
            kind: z.enum(['engine', 'game', 'tool', 'tabletop', 'vr']),
          }),
        )
        .min(1)
        .max(3),

      /** The quoted line on the card, written without the quote marks. */
      hook: z.string(),
      /** 1–2 sentences, inline **bold** allowed. Shown on the card and as the page intro. */
      teaser: z.string(),

      role: z.string(),
      timeframe: z.string(),
      team: z.string().optional(),
      status: z.enum(['Shipped', 'In Development', 'Vertical Slice', 'Live', 'Prototype', 'Archived']),
      stack: z.array(z.string()).default([]),

      links: z
        .array(
          z.object({
            label: z.string(), // keep the house voice: "Download + Play", "Visit Github", "Visit Itch Page", "Download PDF"
            href: z.string().url(),
          }),
        )
        .default([]),

      cover: image(),
      coverAlt: z.string(),
      /** true while the cover is a generated stand-in; shows a small "capture pending" note in dev. */
      coverIsPlaceholder: z.boolean().default(false),
      preview: z
        .object({
          webm: z.string().optional(),
          mp4: z.string().optional(),
        })
        .optional(),

      /** AI-use disclosure + attribution, shown on every project page. */
      credits: z
        .object({
          aiUse: z.string(),
          collaborators: z.array(z.string()).default([]),
          inspiredBy: z.array(z.string()).default([]),
          builtWith: z.array(z.string()).default([]),
        })
        .optional(),
    }),
});

/** EXPERIENCE: one file per role: src/content/experience/<slug>.md (body = description). */
const experience = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/experience' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      org: z.string(),
      start: z.string(), // "Aug 2023"
      end: z.string(), // "Jun 2024" | "Present"
      order: z.number(),
      kind: z.enum(['industry', 'research', 'studio', 'other']),
      image: image().optional(),
      imageAlt: z.string().optional(),
    }),
});

export const collections = { projects, experience };
