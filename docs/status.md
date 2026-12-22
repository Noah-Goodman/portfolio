# Status

Last updated: December 21, 2026.

## Built

- Opening view: the 8-bit range with name, short introduction and a golfer who swings once.
- Project cards and glass openings that link to a page for each project at `/projects/[project name]`.
- Support for a preview image or logo on each project.
- Project list generated from `src/content/projects/`.
- One "Personal Projects" entry whose page will list Noah's smaller projects.
- Working Resume, GitHub, LinkedIn and Email links in the top bar.
- Optional desktop animation with one shot for each entry. Scrolling back rewinds it.
- Plain project list on mobile and for reduced motion.

## To do

### Content

- [ ] Write a description for each project: Soundscape, Saikawa Lab, Pinned Social, SOFSET, EarlyBird, Trny. All six are
      placeholders. Noah will come back with descriptions, content and feedback on the look.
- [ ] Add a preview image or logo for each project.
- [ ] Write the about page for each project.
- [ ] Add each project's role, dates, stack, links and one verified result.
- [ ] Fill in the list of smaller projects in `src/content/projects/personal-projects.md`.
- [ ] Before launch, decide whether the public resume PDF should show a phone number.
- [ ] Write the skills and about sections.

### Design

- [x] Choose a design direction: golf scene first.
- [x] Build the first version of the redesign and replace the default icon.
- [ ] Get Noah's feedback, then work through [design.md](design.md#what-still-needs-work).
- [ ] Add a link preview image.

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
| Animated project content | Title, description, stack, metric and links         | Image, title, description, link to page    |
| Ending                   | A last shot reveals skills, about and contact       | Ends after Personal Projects               |
| Effects                  | Screen shake, impact flash, optional sound          | Not built                                  |
