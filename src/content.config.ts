import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { SHOW_STREAMING } from './data/site';

const projects = defineCollection({
  loader: glob({
    pattern: SHOW_STREAMING ? '*.mdx' : ['*.mdx', '!video-streaming.mdx'],
    base: './src/content/projects',
  }),
  schema: z.object({
    title: z.string(),
    // What the field calls it. Shown in small text above the plain title.
    technical: z.string(),
    summary: z.string(),
    // Who did it and when, e.g. "Solo project · Oct 2026".
    when: z.string(),
    stack: z.array(z.string()),
    // At most two measured numbers for the card. Leave empty if there are none worth showing.
    stats: z.array(z.object({ value: z.string(), label: z.string() })).max(2).default([]),
    // The side column of the project page.
    facts: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
    code: z.string().url().optional(),
    firefox: z.string().url().optional(),
    // Where the project runs: a page on this site, or a section of the project page ("#demo").
    demo: z.string().optional(),
    featured: z.boolean().default(false),
    order: z.number(),
  }),
});

export const collections = { projects };
