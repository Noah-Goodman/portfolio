import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const links = z.array(z.object({
  label: z.string(),
  url: z.url().refine((url) => /^https?:\/\//.test(url), "Use an HTTP or HTTPS URL."),
})).default([]);

const projects = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/projects" }),
  schema: ({ image }) => z.object({
    title: z.string(),
    description: z.string(),
    // Decides the page address: /experience/[file name] or /projects/[file name].
    kind: z.enum(["experience", "project"]).default("project"),
    order: z.number().int().positive(),
    placeholder: z.boolean().default(false),
    image: image().optional(),
    imageAlt: z.string().optional(),
    imageFit: z.enum(["preview", "logo"]).default("preview"),
    // The color behind a logo.
    imageBackground: z.string().optional(),
    role: z.string().optional(),
    dates: z.string().optional(),
    stack: z.array(z.string()).default([]),
    metric: z.string().optional(),
    links,
    // Smaller projects listed together on this entry's page.
    collection: z.array(z.object({
      title: z.string(),
      description: z.string(),
      stack: z.array(z.string()).default([]),
      links,
    })).optional(),
  }),
});

export const collections = { projects };
