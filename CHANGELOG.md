# Changelog

Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versions follow [SemVer](https://semver.org/).

## [Unreleased]

### Added
- Version 7 design. Hero: scroll into a vintage television until the showreel fills the screen, with Pause and Sound controls.
- Services: 15 services with pictures, filter by discipline, "Show all".
- Work: 8 projects with filters. Project pages for Hartvan Clothing (`#hartvan`) and ELL Diamonds (`#ell`).
- Process and Journal sections.
- Staging at https://staging.rainbowmediahouse.com, deployed automatically on every push to `main`.
- GitHub Actions CI: lint and build on every push and pull request.
- `preview.rainbowmediahouse.com`: same staging folder, second name.

### Removed
- Version 6 design: cloud hero, slide-out menu, services rail, AI Lab, scroll reveals.

### Fixed
- Links straight to a section (`/#work`) land on that section.
- Back from a project returns to the same place on the page.
- Mobile hero: photo now fills from under the buttons to the bottom; no empty band, rainbow centred.
- Mobile AI Lab: tiles are a swipe rail instead of three stacked cards.

### Changed
- Studio section: top rule with label and `04` index, disciplines underlined in rainbow colours, five-band arc drawn on scroll (desktop), ink pill CTA. Label no longer floats mid-height.

### Fixed
- Footer: removed ~110px of empty space under the base row.

## [0.1.0] — 2026-12-16

### Added
- Project docs: `PRD.md`, `AGENTS.md`, `docs/` (audit, design system, content register, decisions, roadmap, QA checklist).
- Vite + React + TypeScript app.
- V6 Home: nav, slide-out menu, cursor follower, hero with drifting clouds and parallax, services rail, studio statement, featured work, clients marquee, AI Lab, FAQ, contact footer.
- Self-hosted Latin fonts (Inter, Bricolage Grotesque, Anton) from the V6 reference.

### Fixed (relative to the V6 reference)
- Links to pages missing from the export now point to real targets.
- Menu dialog: focus trap, `Escape` to close, scroll lock, focus return, `aria-expanded` kept in sync.
- Hero height uses `svh` so mobile browser toolbars do not crop it.
