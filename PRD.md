# PRD — Rainbow Media House website (V6)

## 1. Summary

Marketing site for Rainbow Media House, an independent creative studio in India (branding, design, marketing).
This build ports the approved **Version 6 Home** design from `Refrence/` into a maintainable React app.

## 2. Goals

1. Pixel-faithful port of V6 Home at 390, 768, 1024, 1280 and 1440 px.
2. Visitors understand what the studio does in one screen and can start a project in one click.
3. Content lives in data files, so copy and projects change without touching layout code.
4. Accessible (WCAG 2.2 AA) and fast (Lighthouse desktop: Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95).

## 3. Non-goals (this phase)

- Work index page, project detail pages, Journal, About — no V6 designs exist yet (see `docs/ROADMAP.md`).
- CMS, backend, analytics, form backend. The contact form opens the visitor's mail app.
- WebGL / canvas. V6 is CSS + SVG only.

## 4. Users

| User | Need |
|---|---|
| Prospective client (founder, marketing lead) | See work and services quickly, contact the studio |
| Returning client | Recognise the studio, find contact details |
| Recruit | Find socials and the Careers link |

## 5. Scope — Home sections

Order and behaviour match the reference. Details in `docs/AUDIT_V6.md`.

| # | Section | Must have |
|---|---|---|
| 1 | Nav | Fixed; compacts with blur after 80px scroll; active-section underline for Work, Studio, AI Lab |
| 2 | Menu | Slide-out dialog; focus trap; `Escape` closes; scroll lock; scrim click closes |
| 3 | Hero | Headline, sub, 2 CTAs; drifting cloud strips; pointer parallax (fine pointers) |
| 4 | Services | 3 picture cards in a horizontal rail; mouse drag-to-scroll; keyboard scroll |
| 5 | Studio | Statement + CTA |
| 6 | Featured work | 4 project cards, whole card clickable |
| 7 | Clients | Marquee, pauses on hover/focus |
| 8 | AI Lab | 3 tiles, placeholder copy shown as placeholder |
| 9 | FAQ | Accordion, one item open at a time |
| 10 | Contact footer | Form (name, company, email required) → prefilled `mailto:`; socials; legal line |
| — | Cursor follower | Fine pointers only; `View` / `Drag` / `Open` labels |

## 6. Requirements

### Functional
- F1 All in-page links scroll to their section; no link points to a missing page.
- F2 Form validates required fields natively, then opens `mailto:hello@rainbowmediahouse.com` with subject and body filled.
- F3 Reveals fire once per element on scroll.

### Non-functional
- N1 Reduced motion: every animation off; content fully readable.
- N2 Animations pause when the tab is hidden.
- N3 Animate only `transform` and `opacity` (plus the menu/FAQ transitions from the reference).
- N4 No console errors. CLS ≤ 0.1.
- N5 Fonts self-hosted, Latin subset, max 3 families.

## 7. Acceptance

`docs/QA_CHECKLIST.md` passes at all five widths, in Chrome and Safari.

## 8. Open questions

Tracked in `docs/CONTENT.md` (copy/assets) and `docs/DECISIONS.md` (choices awaiting sign-off).
