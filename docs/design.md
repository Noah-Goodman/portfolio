# Design

Noah chose a "golf scene first" direction on December 21, 2026: visitors see the 8-bit range right away, with the projects
directly below it. The first version of that redesign is built and waiting for Noah's feedback.

## Rules to keep

These come from `AGENTS.md`:

- The animation is never the only way to reach content.
- Resume, GitHub, LinkedIn and Contact stay visible in the top bar. Contact opens an email to Noah. All five links
  are plain text until hovered, then show a green 8-bit rounded rectangle with a black outline and white text. The rectangles would sit 4px
  apart if they all showed. The See Projects and Resume buttons are always 8-bit rounded rectangles with a dark green outline.
  "Play the Range" in the top bar and "Download as PDF" on the resume page are pills in the same style. Flat
  color bands go from lighter at the top to darker at the bottom. The line between two bands steps down one pixel after 17%
  of the button's width for the bottom line, 34% for the next one up, and so on. The buttons brighten on hover.
- Project content is real text that keyboards and screen readers can reach.
- Visitors who prefer reduced motion get a plain project list.
- Noah's name uses the pixel font (Press Start 2P). All other text uses DM Mono. Noah chose both. Its weight shows what the text is: medium (500) for names, headings, labels,
  buttons and links; regular (400) for reading text; light (300) for side details such as counts and footers.
- Colors stay limited: fairway green, off-white, sunrise orange and pale glass blue.

## How it looks now

- **Opening view:** a sunset driving range fills the screen, with Noah's name in the sky and a small golfer on a hill at the
  far end. The golfer swings once when the page loads.
- **Golfer:** right-handed and hitting out through the glass, so his left foot is closest to the viewer and his chest faces
  the left edge of the screen. His head turns to follow the ball. He holds his finish, looking at the ball, until the next
  swing. Yards count from him, so the 200 sign is closer to the viewer than the 150 sign.
- **Small screens:** at 860px wide and below, the name comes first, then the golfer on the hill, then the buttons on the
  grass. The far flag and the 150 sign stand on the mowed path. The 150 sign is to the 200 sign as the 150 flag is to the
  200 flag. Short phones have room for only the far flag and the 150 sign.
- **Play the Range button:** on desktop, the opening shot launches 10° left of straight up and leaves the screen. It comes
  back in from the top middle, hits the glass 100 ms later and stays stuck beside the other buttons. The cracks start only
  once the ball has landed. The ball and the piece of glass next to it are the button. Clicking it knocks the ball through,
  which reveals a dark (#142d27) hole in the page behind it, and starts the range. Only the ball has a hole behind it: the
  normal scene shows under the piece of glass. The button shrinks in narrower windows, and the flags and signs move so it doesn't cover them. Phones and visitors who
  prefer reduced motion don't get the break, because the range doesn't play there.
- **Top bar:** frosted glass, like the navbar on Noah's Ark Studios site: 60% cream over a 24px blur, with a soft shadow
  once the page scrolls. The page starts underneath it, so the scene shows through.
  On every page, once the main heading scrolls out of sight, the name in the bar slides to the middle and doubles in
  size over 300 ms, while a "Play the Range" button fades in on the left. Scrolling back up reverses it. On the
  home page the button starts the range; on other pages it opens the home page and starts the range there.
  Below 1024px wide, the links collapse into a hamburger button that slides in a dark green panel with an icon beside each
  link, based on [this Dribbble shot](https://dribbble.com/shots/23033322-Hamburger-Menu).
- **Project cards:** the home page shows only Noah's projects, not his jobs. Cards are squares filled by a preview image of the project or the job's logo. The text is the same header as on the
  resume page: role, company, place and dates for jobs, and name and dates for projects. A gradient, 0.6 black at its darkest,
  keeps it readable over the image. Until an image is added, a pixel picture icon shows. Clicking anywhere on a card opens
  that entry's page.
  Cards have 8px rounded corners and grow to 1.05 times their size on hover.
- **Project panels:** above 1050px wide, with a mouse, the home page cards sit in one row of tall panels. The one pointed
  at or focused widens over 350 ms to show its description and tools, and stays open until another takes over. The first
  is open when the page loads. Smaller screens and touchscreens show the square cards.
- **Work experience button:** an orange "See Work Experience" button is centered under the project cards. It opens the resume
  page at its Experience section, and hides while the range plays.
- **Languages and tools:** 8-bit rounded rectangles in one flat color. Gradients are only for buttons.
- **Page corner:** the top right corner of a card peels back, with a small bounce, to show that it opens a page. The flap
  has the same 8px rounded corner as the card, drawn as a smooth curve like the card's. On computers it
  appears on hover or keyboard focus, so titles aren't underlined on hover. On the panels it starts 100 ms after the panel
  starts to widen. On phones one card is peeled at a time: the next card takes over once 75% of it is on
  screen, and scrolling up, the card above takes over once all of it is.
- **Experience and project pages:** each job has a page at `/experience/[name]` and each project has one at
  `/projects/[name]`. Job pages are linked only from the resume page, link back to it, and
  have no previous or next links. Both use the same format: the project card, without
  its link and page corner, and the write-up. On wide screens the card sits to the right
  of the text, level with its top; at 960px and below it is centered above it. Until Noah writes
  more, the write-up is the entry's resume bullet points.
- **Personal Projects:** hidden until at least one project is listed in it. One card and one glass break stand for all of Noah's smaller projects, which don't each need a
  full tile. Its page lists them all.
- **Resume page:** `/resume` has a beige background and black text. Contact, education and skills sit in a left sidebar,
  with experience and projects on the right. At 960px wide and below it becomes one column with skills last. The content
  is in `src/data/resume.ts`. Each experience and project header links to its page, with an icon on the right. The bullet
  points show below the headers on wide screens and are hidden at 960px and below. They are in both `src/data/resume.ts`
  and the Markdown files in `src/content/projects/`, so a wording change goes in both.
  An orange "Download as PDF" pill stays in the bottom right corner while the page scrolls. It downloads
  `public/Noah_Goodman_Resume.pdf`, so replace that file when the resume changes. It doesn't print.
- **Shot animation:** "Play the range" uses the same scene and golfer. The ball flies behind glass that is already broken. The broken openings sit on both sides so the golfer
  stays visible. Clicking an opening goes to that project's page. Older cracks fade so the text is easier to read.
  One dark green bar at the top holds the scroll hint, the shot count and the "Esc to exit" button. There is no bottom bar.
- **Shared links:** a link to the site shows `public/share-preview.png`, the driving range with Noah's name in the sky. A
  project with a preview image shows that image instead.
- **Reduced motion:** the golfer stands still and the animation button is hidden.

## What still needs work

- Saikawa Lab, Pinned Social, SOFSET and Personal Projects need an image: a screenshot or a logo.
