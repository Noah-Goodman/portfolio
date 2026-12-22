# AGENTS.md

Personal portfolio site for Noah Goodman, a Computer Science student at Emory University (Class of 2027, Economics minor)
looking for software engineering roles. The site is built with Astro.

Read `docs/` first: `overview.md` (purpose and reasons), `design.md` (what needs work), and `status.md` (what is built and
which decisions are open). The page opens on the driving range with the project list below it, and the full shot sequence
is optional. The plan below differs from the current build where `status.md` says so.

## Design concept: "Incoming"

The viewer stands behind a pane of glass at the far end of a driving range, looking back down it at a golfer about
200 yards away. As you scroll, the golfer drives balls straight at the screen. Each ball shatters the glass, and the
shards fall away to reveal a project. Scrolling further brings the next shot and the next project.

The camera sits at eye level, so the horizon runs across the middle of the screen and the golfer stands on it at
center. At 200 yards the golfer is only a few pixels tall and every ball starts as a dot at the horizon.

1. **The range (hero):** a pixel driving range stretching to the horizon, with a small golfer on the tee at center
   horizon. Name and title sit on the glass in front of the scene. The glass is intact, with a faint pixel glare so it
   reads as a surface.
2. **The shot:** on scroll, the golfer swings. The ball starts as a one- or two-pixel dot at the tee and grows in
   stepped scale increments as it flies toward the viewer, with a small arc and a pixel shadow on the fairway.
3. **Impact:** the ball hits the glass and a jagged crack pattern spreads from the impact point. Each shot lands in a
   different region of the screen; the first hits the top left. Crack lines are drawn on the pixel grid, not as smooth
   vectors.
4. **The shatter:** the pane breaks into chunky shards that tumble and fall off the bottom of the screen, revealing
   the project card behind it. Each card covers one entry from experience and projects (Soundscape, Saikawa Lab,
   Pinned Social, SOFSET, EarlyBird, Trny) and shows the title, a short description, the stack as chips, one standout
   metric, and links.
5. **Reload:** a fresh pane slides in (or the scene resets), the golfer tees up again, and the cycle repeats for the
   next project.
6. **Final shot:** after the last project, one more ball shatters the glass to reveal skills, about, and contact.

Scroll drives each shot as a scrubbed timeline, so scrolling back up rewinds it: shards fly back up and reassemble,
and the ball retreats to the tee.

Visual direction: 8-bit pixel art with a golf theme. It is not a reference to a particular game.

- **Palette:** limited to about 12–16 colors, built around fairway green, off-white, and a sunrise-orange accent, plus
  a pale glass blue for the pane, cracks, and shards.
- **Sprites:** drawn small and scaled with `image-rendering: pixelated`. Sprite positions snap to the pixel grid, so
  motion moves in chunky steps rather than smooth sub-pixel movement. This applies to the ball's growth and to falling
  shards.
- **Shards:** a few pre-authored crack and shard layouts, varied per project so every shatter doesn't look identical.
  Shards are flat-colored polygons with a one-pixel highlight edge.
- **Impact feedback:** a short screen shake and a one- or two-frame white flash on impact, both kept small.
- **Type:** DM Mono for everything except Noah's name, which uses a pixel font (Press Start 2P) in the hero, navbar and
  menu. Weight 500 for names, headings, labels, buttons and links; 400 for reading text; 300
  for side details such as counts and footers. The font has no bold, so never go above 500.
- **Sound:** optional chiptune effects (swing, whoosh, crack, shatter), muted by default behind a speaker toggle.
- A small counter (for example, "SHOT 3/6") shows progress through the projects.

### Non-negotiables

- **Recruiters come first.** A sticky top bar with Resume (PDF), GitHub, LinkedIn, and Email is always visible. The
  animation must never be the only way to reach content.
- **Content lives under the glass.** Project cards are real text in the DOM, not canvas or SVG text. The glass, ball,
  golfer, and shards form a decorative overlay marked `aria-hidden="true"`, with `pointer-events: none` once shattered.
  Screen readers and keyboard users reach every card no matter how far the page is scrolled. If a link in a covered
  card receives focus, the card is revealed immediately.
- **Reduced motion:** under `prefers-reduced-motion: reduce`, the page renders as a plain list of cards with no glass,
  no ball, no shake, and no flash.
- **Mobile:** the same shot-and-shatter sequence in a single column, with cards sized to the viewport. Fewer, larger
  shards keep it cheap to animate. No horizontal page scroll.
- **Performance:** animate only `transform` and `opacity`, and never trigger layout during a shot. The shatter must hold
  60fps on a mid-range phone.
- **Accessibility:** semantic headings, keyboard-focusable links, and no flashing faster than three times per second.

## Stack

- **Astro** (static output). Project and experience entries belong in a content collection so that adding one means
  adding a markdown file, not editing layout code. The number of shots comes from the collection, so a new entry gets
  its own shot automatically.
- **GSAP** (ScrollTrigger) for the scroll-driven shots. Each project gets a pinned section with a scrubbed timeline of
  swing, flight, impact, crack, and shatter. Import GSAP in the client-side `<script>` of the component that uses it,
  not globally.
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
- Noah also edits these files directly. Before changing or replacing any file, re-read the current version and check for
  Noah's edits, then build on them. Never overwrite a file from an older copy.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
