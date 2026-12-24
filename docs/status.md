# Status

Last updated: December 24, 2026.

## Built

- Opening view: the 8-bit range with name, short introduction and a golfer on a hill who swings once and holds his finish.
- Small-screen opening view with the buttons below the golfer.
- On desktop, the opening shot sticks in the glass and becomes the "Play the Range" button.
- Project cards and glass openings that link to a page for each project at `/projects/[name]`.
- A page for each job at `/experience/[name]`, linked only from the resume page.
- A "See Work Experience" button under the project cards that opens the resume page at Experience.
- Resume page at `/resume`, with its content in `src/data/resume.ts`. The page leaves the phone number off.
- Resume headers that link to each entry's page. The bullet points are hidden at 960px and below.
- The project card and resume bullet points on the experience and project pages. The bullet points are in both
  `src/data/resume.ts` and `src/content/projects/`, so a wording change goes in both.
- One project card component, `src/components/ProjectCard.astro`, for the home page and the entry pages.
- Square project cards with the resume header over the image, and a page corner that peels back.
- Project panels on large screens that widen on hover or keyboard focus.
- Support for a preview image or logo on each project.
- Project list generated from the projects in `src/content/projects/`.
- Projects: EarlyBird, Trny, isomarket and Toupé.
- One "Personal Projects" entry for Noah's smaller projects, hidden until it lists some.
- Working Resume, GitHub, LinkedIn and Contact links in the top bar.
- Top bar name that grows and moves to the middle on every page once the main heading scrolls past, with a "Play the
  Range" button. On other pages the button opens the home page and starts the range.
- Optional desktop animation with one shot for each project. Scrolling back rewinds it.
- Plain project list on mobile and for reduced motion.

## To do

### Content

- [ ] Write a description for each project: Soundscape, Saikawa Lab, Pinned Social, SOFSET, EarlyBird, Trny. All six are
      placeholders. Noah will come back with descriptions, content and feedback on the look.
- [ ] Add a preview image or logo for Saikawa Lab, Pinned Social, SOFSET and Personal Projects.
- [ ] Write a fuller about page for each project. The pages show the resume bullet points for now.
- [ ] Add each project's links and one verified result, and the role for Trny and EarlyBird.
- [ ] Fill in the list of smaller projects in `src/content/projects/personal-projects.md`.
- [ ] Write the skills and about sections.

### Design

- [x] Choose a design direction: golf scene first.
- [x] Build the first version of the redesign and replace the default icon.
- [ ] Get Noah's feedback, then work through [design.md](design.md#what-still-needs-work).
- [x] Add a link preview image.

### Launch

- [ ] Run the manual checks in the README.
- [x] Commit the work and push it to `main` on GitHub.
- [ ] Choose hosting and a domain, then deploy.

## Open decisions

The original plan in `AGENTS.md` and the current build differ. Noah hasn't chosen between them yet,
except for the opening view, which is now the range.

| Topic                    | Plan in `AGENTS.md`                                 | Current build                              |
| ------------------------ | --------------------------------------------------- | ------------------------------------------ |
| Glass                    | A fresh pane for each shot                          | One pane; earlier holes stay open          |
| Mobile                   | Same animation in one column                        | Project list only                          |
| Animated project content | Title, description, stack, metric and links         | Image, resume header, link to page         |
| Ending                   | A last shot reveals skills, about and contact       | Ends after the last project                |
| Effects                  | Screen shake, impact flash, optional sound          | Not built                                  |
