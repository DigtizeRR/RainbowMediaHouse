# PRD — Rainbow Media House website (V7)

## 1. Summary

Marketing site for Rainbow Media House, an independent creative studio in India (branding, design, marketing).
This build ports the approved **Version 7** design from `Refrence/` into a maintainable React app.

## 2. Goals

1. Pixel-faithful port of V7 at 390, 768, 1024, 1280 and 1440 px.
2. Visitors understand what the studio does in one screen and can start a project in one click.
3. Content lives in one data file, so copy and projects change without touching layout code.
4. Accessible (WCAG 2.2 AA) and fast (Lighthouse desktop: Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95).

## 3. Non-goals (this phase)

- CMS, backend, analytics, form backend. The contact form opens the visitor's mail app.
- Journal articles on this site. Posts link to the live site.
- WebGL / canvas. V7 is CSS transforms, pictures and one video.

## 4. Users

| User | Need |
|---|---|
| Prospective client (founder, marketing lead) | See work and services quickly, contact the studio |
| Returning client | Recognise the studio, find contact details |
| Recruit | Find socials and the Careers link |

## 5. Scope

Order and behaviour match the reference. Details in `docs/AUDIT_V7.md`.

| # | Section | Must have |
|---|---|---|
| 1 | Nav | Over the artwork at the top; hidden while the camera moves into the film; solid bar over the page; drop-down panel ≤ 860px |
| 2 | Hero | Television on a hill; scrolling moves the camera into the set until the showreel fills the screen; Play our film; Pause and Sound controls |
| 3 | Studio | Statement |
| 4 | Services | 15 services, filter by discipline, 6 shown until "Show all" |
| 5 | Work | 8 projects, filter by category; two open project pages, the rest open the live site |
| 6 | Process | 4 steps |
| 7 | Clients | Marquee, pauses on hover/focus |
| 8 | Journal | 4 posts, linked to the live site |
| 9 | FAQ | Accordion, one item open at a time |
| 10 | Contact footer | Form (name, company, email required) → prefilled `mailto:`; socials; legal line |
| — | Project pages | `#hartvan`, `#ell`: cover, facts, story, deliverables, next project |
| — | Pointer label | Fine pointers only; `View` / `Visit` on work cards |

## 6. Requirements

### Functional
- F1 All in-page links scroll to their section, also when opened directly (`/#work`); no link points to a missing page.
- F2 Form validates required fields natively, then opens `mailto:hello@rainbowmediahouse.com` with subject and body filled.
- F3 Back from a project page returns to the same place on Home.

### Non-functional
- N1 Reduced motion: every animation off, hero is one screen, film waits for Play; content fully reachable.
- N2 Loops pause when the tab is hidden; the film pauses when the hero is off screen.
- N3 Animate only `transform` and `opacity` (plus the colour transitions from the reference).
- N4 No console errors. CLS ≤ 0.1.
- N5 Fonts self-hosted, Latin subset, max 3 families.

## 7. Acceptance

`docs/QA_CHECKLIST.md` passes at all five widths, in Chrome and Safari.

## 8. Open questions

Tracked in `docs/CONTENT.md` (copy/assets) and `docs/DECISIONS.md` (choices awaiting sign-off).
