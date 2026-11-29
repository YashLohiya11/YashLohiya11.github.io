import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    kind: z.enum(['research', 'software', 'ml']),
    status: z.enum(['ongoing', 'shipped', 'complete']),
    stack: z.array(z.string()),
    // One-line method and result for the projects table (Table 1).
    method: z.string(),
    result: z.string(),
    // Headline numbers shown on the card and page. Only real, verified figures.
    // The one big number shown next to the project in lists.
    headline: z.object({ value: z.string(), label: z.string() }),
    metrics: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
    repo: z.string().url().optional(),
    link: z.string().url().optional(),
    featured: z.boolean().default(false),
    order: z.number().default(99),
  }),
});

const notes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string(),
    draft: z.boolean().default(true),
  }),
});

export const collections = { projects, notes };
