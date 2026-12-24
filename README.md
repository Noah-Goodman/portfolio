# Noah Goodman — Incoming

An Astro portfolio that opens on an 8-bit driving range, with the project list directly below it. On desktop, the golfer's opening shot comes back down and sticks in the glass, where the ball becomes the **Play the Range** button. It starts an optional, scroll-driven sequence behind a continuous pane of glass: each swing sends a ball into a project cell, the glass cracks, and the ball drops away with the shards. Previous holes stay open. Scrolling upward reverses the sequence.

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

Entries live in `src/content/projects/*.md`. They are ordered by `order`. The home page shows only projects, and the shot count comes from how many there are. The entries have their resume bullet points but still need descriptions, and most need images.

```yaml
---
title: Project name
description: A short, one-sentence project description.
kind: project
order: 7
placeholder: false
image: ./images/project-name.png
imageAlt: What the image shows
imageFit: preview
imageBackground: "#000"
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

Each entry gets its own page. `kind: experience` puts it at `/experience/[file name]`; `kind: project`, the default, puts it at `/projects/[file name]`. Experience pages are linked only from the resume page, so each one needs an entry in `src/data/resume.ts`. The Markdown below the settings is the page's write-up. Only `title`, `description` and `order` are required; anything left out is hidden or marked as coming soon.

Put images in `src/content/projects/images/`. Use `imageFit: preview` for screenshots, which fill the frame, and `imageFit: logo` for logos, which are shown whole on a light background. `imageBackground` sets a different color behind a logo. Cards are square with text over the lower half and keep the top of a preview, so put what matters near the top middle.

The same card appears at the top of the entry's own page, where it isn't a link, and on the home page for projects. It shows the entry's header from `src/data/resume.ts` (role, company, place and dates) and the `stack` from its Markdown file. An entry that isn't on the resume shows its `title` and `dates`. The animated openings show the same image and header without the stack. On large screens the home page cards are panels, and the open one also shows the `description`. Clicking a card or an opening opens the project's page, which shows the card and the write-up. `metric` and `links` aren't shown, so put links in the write-up.

`personal-projects.md` holds the smaller projects that don't need their own card. List them under `collection`, and they appear together on its page. While `collection` is empty, the entry has no card, shot or page:

```yaml
collection:
  - title: Small project
    description: One or two sentences.
    stack: [Python]
    links:
      - label: Source
        url: https://github.com/your-account/small-project
```

The resume page is `src/pages/resume.astro`, and its content is in `src/data/resume.ts`. Each resume entry's `id` is the file name of the page its header links to. The bullet points are in both `src/data/resume.ts` and the Markdown files, so make wording changes in both. The Resume, GitHub, LinkedIn, and Contact links are in `src/data/profile.ts`. Unconfigured links are marked as pending rather than pointing to invented destinations.

## Animation

- `src/HomePage.astro`: opening view, opt-in controls, semantic cards, desktop scene, and client-side GSAP imports.
- `src/scripts/flight.ts`: one swing/flight/impact segment per project, scroll pinning, rewind, resizing, and exit behavior.
- `src/scripts/glass.ts`: deterministic pixel cracks, circular openings, highlighted rims, and falling shards. Geometry is generated at setup or resize; scrolling updates only transforms and opacity.
- `src/scripts/scene.ts`: paints the driving range for the opening view and the animation.
- `src/scripts/hero.ts`: lays out the opening view for wide and small screens and plays one swing on load. `LAUNCH_ANGLE` sets the ball's direction, in degrees left of straight up.
- `src/GlassCta.astro` and `src/scripts/cta.ts`: the ball stuck in the glass, which is the button that starts the range. `REENTRY_MS` sets how long the ball takes from the top edge to the glass. Nothing breaks until it lands.
- `src/scripts/brand.ts`: grows the navbar name and shows the play button on every page once the main heading scrolls past. On other pages the button opens `/#play`, which starts the range on the home page.
- `src/scripts/swing.ts`: swing timing shared by both views, and the check for screens that can play the range.
- `src/art/golfer.ts`: the swing poses and the three finishes that follow the ball, drawn from joint positions at build time.
- `src/scripts/fold.ts`: the page corner that peels back on a card. `SIZE`, `SPEED` and `BOUNCE` set how it moves, and `DELAY` sets how long after a panel starts to widen it starts. It follows hover and keyboard focus on computers, and scrolling on phones.
- `src/scripts/panels.ts`: opens the project panel that the mouse or keyboard focus reaches on large screens. The panels' look is in `src/HomePage.astro`.
- `src/art/placeholder.ts`: the picture shown until a project has its own image.
- `src/scripts/header.ts`: paints the range at the top of each project page.
- `src/Golfer.astro` and `src/Ball.astro`: pixel sprites.
- `src/components/ProjectCard.astro`: the project card, its page corner, and how it looks as an opening in the glass.
- `src/components/ProjectImage.astro`: the image, logo or placeholder that fills a card.
- `src/ProjectPage.astro`: the page layout shared by experience and projects.
- `src/pages/experience/[id].astro` and `src/pages/projects/[id].astro`: the routes for those pages.
- `src/data/entries.ts`: the order, addresses and page list for all entries.
- `src/Theme.astro`: design tokens.

Openings sit on both sides of a clear center lane so the golfer stays visible. The animation requires a fine pointer, hover support, a viewport of at least 768 × 700, and motion enabled. Smaller screens and reduced-motion users get the normal project list, and the glass in the opening view stays whole. GSAP is loaded only after opting in.

## Manual checks

1. Load the page. The golfer should swing once and hold his finish, watching the ball. On desktop, the ball should come back, stick in the glass and become the button. Browse every card without starting the animation.
2. Click the ball. It should drop through the glass and start the animation. Scroll through every swing, impacts, and reveals.
3. Scroll back to the beginning; the shards should reassemble and the ball return to the tee.
4. Exit with the "Esc to exit" button, then start again and exit with Escape.
5. Resize between wide and smaller desktop widths while the animation is running.
6. Enable reduced motion or switch to a mobile viewport; the pin and glass should disappear and every card remain readable.
7. Tab to a covered card; the animation should exit and reveal the project list immediately.
8. Click a card and a glass opening. Each should open that project's page, and Back from an opening should return to the same shot.

The repository has no automated test suite or lint command. `npm run build` validates the static build; browser checks validate interaction and layout.
