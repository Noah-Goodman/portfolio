# Noah Goodman — Incoming

An Astro portfolio that opens on an 8-bit driving range, with the project list directly below it. On desktop, **Play the range** starts an optional, scroll-driven sequence behind a continuous pane of glass: each swing sends a ball into a project cell, the glass cracks, and the ball drops away with the shards. Previous holes stay open. Scrolling upward reverses the sequence.

## Development

```sh
npm install
npm run astro -- dev --background
npm run astro -- dev status
npm run astro -- dev logs
npm run astro -- dev stop
```

```sh
npm run build
npm run preview
```

## Projects and experience

Entries live in `src/content/projects/*.md`. They are ordered by `order`; the shot count comes from the collection. All entries are still placeholders.

```yaml
---
title: Project name
description: A short, one-sentence project description.
order: 7
placeholder: false
image: ./images/project-name.png
imageAlt: What the image shows
imageFit: preview
role: Your role
dates: Fall 2026
stack: [Astro, TypeScript]
metric: An optional verified result.
links:
  - label: Source
    url: https://github.com/your-account/your-project
---

## What I built

The full write-up goes here, in Markdown.
```

Each entry gets its own page at `/projects/[file name]`. The Markdown below the settings is the page's write-up. Only `title`, `description` and `order` are required; anything left out is hidden or marked as coming soon.

Put images in `src/content/projects/images/`. Use `imageFit: preview` for screenshots, which fill the frame, and `imageFit: logo` for logos, which are shown whole on a light background. Wide images (16:9) work best for previews.

The animated opening shows the image, title and description, and clicking it opens the project's page. The cards also show the stack and metric. Links appear on the project's page. Keep animated descriptions short enough to fit inside the circular opening.

`personal-projects.md` holds the smaller projects that don't need their own card. List them under `collection`, and they appear together on its page:

```yaml
collection:
  - title: Small project
    description: One or two sentences.
    stack: [Python]
    links:
      - label: Source
        url: https://github.com/your-account/small-project
```

The résumé PDF is in `public/`. Its path and the GitHub, LinkedIn, and email links are in `src/data/profile.ts`. Unconfigured links are marked as pending rather than pointing to invented destinations.

## Animation

- `src/IncomingRange.astro`: opening view, opt-in controls, semantic cards, desktop scene, and client-side GSAP imports.
- `src/scripts/flight.ts`: one swing/flight/impact segment per entry, scroll pinning, rewind, resizing, and exit behavior.
- `src/scripts/glass.ts`: deterministic pixel cracks, circular openings, highlighted rims, and falling shards. Geometry is generated at setup or resize; scrolling updates only transforms and opacity.
- `src/scripts/scene.ts`: paints the driving range for the opening view and the animation.
- `src/scripts/hero.ts`: lays out the opening view and plays one swing on load.
- `src/scripts/swing.ts`: swing timing shared by both views.
- `src/art/golfer.ts`: the seven swing poses, drawn from joint positions at build time.
- `src/art/placeholder.ts`: the picture shown until a project has its own image.
- `src/scripts/header.ts`: paints the range at the top of each project page.
- `src/Golfer.astro` and `src/Ball.astro`: pixel sprites.
- `src/ProjectImage.astro`: a project's preview image or logo.
- `src/pages/projects/[id].astro`: the project pages.
- `src/Theme.astro`: design tokens.

Openings sit on both sides of a clear center lane so the golfer stays visible. The animation requires a fine pointer, hover support, a viewport of at least 768 × 700, and motion enabled. Smaller screens and reduced-motion users get the normal project list. GSAP is loaded only after opting in.

## Manual checks

1. Load the page. The golfer should swing once and return to address. Browse every card without starting the animation.
2. Start the animation and scroll through every swing, impacts, and reveals.
3. Scroll back to the beginning; the shards should reassemble and the ball return to the tee.
4. Use the numbered project buttons, then exit with the button or Escape.
5. Resize between wide and smaller desktop widths while the animation is running.
6. Enable reduced motion or switch to a mobile viewport; the pin and glass should disappear and every card remain readable.
7. Tab to a covered card; the animation should exit and reveal the project list immediately.
8. Click a card and a glass opening. Each should open that project's page, and Back from an opening should return to the same shot.

The repository has no automated test suite or lint command. `npm run build` validates the static build; browser checks validate interaction and layout.
