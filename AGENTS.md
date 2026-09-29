# AGENTS.md

Personal portfolio site for Noah Goodman, a Computer Science student at Emory University (Class of 2027, Economics minor)
looking for software engineering roles. The site is built with Astro.

## Design concept: "The Drive"

The page is one scroll-driven golf shot. Scrolling moves the ball along its flight, and project tiles sit along the
fairway like distance markers.

1. **Tee box (hero):** a pixel golfer beside a ball on a tee, then name and title. An NES-style swing power meter
   fills on click or first scroll and launches the ball.
2. **The flight:** the ball follows an SVG arc past tiles for experience and projects (Soundscape, Saikawa Lab, Pinned
   Social, SOFSET, EarlyBird, Trny). Each tile is an RPG-style dialog box whose text types out as the ball passes, and
   shows the stack as chips, one standout metric, and links.
3. **The green:** the ball drops in the cup ("HOLE IN ONE!"), and skills appear as a game stats screen styled as a
   scorecard.
4. **19th hole:** about and contact. A "cartridge swap" easter egg swaps the golf sprites for other interests
   (snowboarding, surfing, skating, chess).

Visual direction: 8-bit pixel art in homage to NES _Golf_ (1984).

- **Palette:** limited to about 12–16 colors, built around fairway green, off-white, and a sunrise-orange accent.
- **Sprites:** drawn small and scaled with `image-rendering: pixelated`. Sprite positions snap to the pixel grid, so
  motion moves in chunky steps rather than smooth sub-pixel movement.
- **Type:** a pixel font (Press Start 2P) for headings, labels, and numbers only. Body text uses a readable monospace,
  because pixel fonts are hard to read in paragraphs.
- **Sound:** optional chiptune effects, muted by default behind a speaker toggle.
- A small yardage counter shows scroll progress.

### Non-negotiables

- **Recruiters come first.** A sticky top bar with Resume (PDF), GitHub, LinkedIn, and Email is always visible. The
  animation must never be the only way to reach content.
- **Reduced motion:** under `prefers-reduced-motion: reduce`, the page renders as a plain list of cards with no scroll
  animation, and dialog text appears in full instead of typing out.
- **Mobile:** the flight runs vertically, with tiles alternating left and right. No horizontal page scroll.
- **Accessibility:** tile content is real text in the DOM (not canvas or SVG text), and the page uses semantic headings
  and keyboard-focusable links.

## Stack

- **Astro** (static output). Project and experience entries belong in a content collection so that adding one means
  adding a markdown file, not editing layout code.
- **GSAP** (ScrollTrigger and MotionPathPlugin) for the scroll-driven ball flight. Import it in the client-side
  `<script>` of the component that uses it, not globally.
- Scoped `<style>` in `.astro` components, with design tokens as CSS custom properties on `:root`.

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

Other commands: `npm run build` (production build to `dist/`) and `npm run preview` (serve the build).

## Conventions

- Comments describe the code as it is now, never as a change from what it was. History belongs in commit messages.
- No AI attribution in commits or PRs.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
