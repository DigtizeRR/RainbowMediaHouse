# PRD — Rainbow Media House website

## 1. Summary

Marketing site for Rainbow Media House, an independent creative studio in India (branding, design, marketing).
The approved **Version 7** design from `Refrence/`, extended to separate pages and a CMS.

## 2. Goals

1. Pixel-faithful port of V7 at 390, 768, 1024, 1280 and 1440 px.
2. Visitors understand what the studio does in one screen and can start a project in one click.
3. Editors change all content in the site's own CMS, without a developer.
4. Every page has its own address and is complete HTML, so search engines can read it.
5. Accessible (WCAG 2.2 AA) and fast (Lighthouse desktop: Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95).

## 3. Non-goals (this phase)

- Analytics.
- WebGL / canvas. V7 is CSS transforms, pictures and one video.

## 4. Users

| User | Need |
|---|---|
| Prospective client (founder, marketing lead) | See work and services quickly, contact the studio |
| Returning client | Recognise the studio, find contact details |
| Recruit | Find socials and the Careers link |

## 5. Scope

| Address | Content |
|---|---|
| `/` | Clouds, rainbow, hero film, 6 services in a drifting row, statement, 4 projects, clients, testimonials, 3 posts |
| `/about/` | Statement, why us, mission, founder, process, testimonials |
| `/services/`, `/services/…/` | 15 services with filter; one page each: introduction, what it covers, related work, process, other services |
| `/work/`, `/work/…/` | 12 projects with filter; one page each: facts, story, pictures, deliverables, next project |
| `/clients/` | 46 logos, testimonials |
| `/blog/`, `/blog/…/` | Posts |
| `/faqs/` | 16 questions in 3 topics |
| `/contact/` | Form → email to the site address; careers |
| 404 | Off air |
| `/admin/` | CMS |

Every page: menu, footer with links, socials and the "Designed by Digtize" credit.

## 6. Requirements

### Functional
- F1 Every page opens directly at its address; no link points to a missing page; old WordPress addresses redirect.
- F2 Form validates required fields natively, then emails the site address (CMS → Site settings) with the visitor as reply address. If that fails, it keeps the answers and shows the address.
- F3 Back returns to the same place on the previous page.
- F4 CMS: sign-in, edit, preview before saving, drafts, history, media, editors. A save is on the site at once when the CMS is hosted.

### Non-functional
- N1 Reduced motion: every animation off, hero is one screen, film waits for Play; content fully reachable.
- N2 Loops pause when the tab is hidden; the film pauses when the hero is off screen.
- N3 Animate only `transform` and `opacity` (plus the colour transitions from the reference, the page wipe and the logo drawing, D-015).
- N4 No console errors. CLS ≤ 0.1.
- N5 Fonts self-hosted, Latin subset, max 3 families.

## 7. Acceptance

`docs/QA_CHECKLIST.md` passes at all five widths, in Chrome and Safari.

## 8. Open questions

Tracked in `docs/CONTENT.md` (copy/assets) and `docs/DECISIONS.md` (choices awaiting sign-off).
