# Design

Noah chose a "golf scene first" direction on December 21, 2026: visitors see the 8-bit range right away, with the projects
directly below it. The first version of that redesign is built and waiting for Noah's feedback.

## Rules to keep

These come from `AGENTS.md`:

- The animation is never the only way to reach content.
- Resume, GitHub, LinkedIn and Email stay visible in the top bar.
- Project content is real text that keyboards and screen readers can reach.
- Visitors who prefer reduced motion get a plain project list.
- Noah's name uses the pixel font (Press Start 2P). All other text uses DM Mono. Noah chose both. Its weight shows what the text is: medium (500) for names, headings, labels,
  buttons and links; regular (400) for reading text; light (300) for side details such as counts and footers.
- Colors stay limited: fairway green, off-white, sunrise orange and pale glass blue.

## How it looks now

- **Opening view:** a sunset driving range fills the screen, with Noah's name in the sky and a large golfer on the tee. The
  golfer swings once when the page loads. This works on desktop and mobile.
- **Top bar:** frosted glass, like the navbar on Noah's Ark Studios site: 60% cream over a 24px blur, with a soft shadow
  once the page scrolls. The page starts underneath it, so the scene shows through.
  Once the large name in the opening view scrolls out of sight, the name in the bar slides to the middle and doubles in
  size over 300 ms, while a rounded "Play the Range" button fades in on the left. Scrolling back up reverses it.
  Below 1024px wide, the links collapse into a hamburger button that slides in a dark green panel with an icon beside each
  link, based on [this Dribbble shot](https://dribbble.com/shots/23033322-Hamburger-Menu).
- **Project cards:** the top half shows a preview image of the project or the job's logo. Until an image is added, it shows
  a "coming soon" picture. Clicking anywhere on a card opens that project's page.
- **Project pages:** every project has a page at `/projects/[project name]` with its image, write-up, role, dates, result,
  stack and links.
- **Personal Projects:** one card and one glass break stand for all of Noah's smaller projects, which don't each need a
  full tile. Its page lists them all.
- **Shot animation:** "Play the range" uses the same scene and golfer. The broken openings sit on both sides so the golfer
  stays visible. Clicking an opening goes to that project's page. Older cracks fade so the text is easier to read.
- **Reduced motion:** the golfer stands still and the animation button is hidden.

## What still needs work

- All entries need an image: a wide screenshot or a logo.
- Project descriptions in the animation must be short. About 90 characters fit in the openings.
- Work experience and projects look the same. The site doesn't yet record which entries are which.
- There is no preview image for when the link is shared. It needs the final web address.
