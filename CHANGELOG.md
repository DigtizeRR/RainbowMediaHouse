# Changelog

Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versions follow [SemVer](https://semver.org/).

## [Unreleased]

### Added
- Separate pages with their own addresses: About, Services, Work, Clients, Blog, FAQs, Contact, and one page per service, project and post.
- CMS at `/admin/` for all content: drafts, preview, history, media library, several editors.
- Project photographs, 4 more projects, client logos, testimonials, founder message and full blog posts from the live site.
- Page transitions, scroll-driven motion, pinned picture row on project pages.
- Titles, descriptions, sharing pictures, structured data and a sitemap for every page.
- "Designed by Digtize" in the footer.
- Redirects from the WordPress addresses.
- The CMS runs on staging: https://staging.rainbowmediahouse.com/admin/. Edits show on the site at once and are backed up daily.
- Blog posts have a table of contents, built from their headings: left of the text, in view while reading, with the current section marked. On phones it opens above the text.

### Changed
- Simpler, smaller look after the client meeting of 26 December: headings in Bricolage Grotesque (Anton is gone), small centred page tops without the large rainbow mark.
- Grass and flowers on the hill in the hero sway in a light breeze, each at its own moment. The hill and the television stand still, and the grass comes to rest as the camera moves in.
- Home opens on clouds and text without the rainbow, with one word in the logo colours; scrolling brings up the hill and the television under a rainbow. Three projects, about eight client logos under a small "Trusted by", and four posts in a row.
- Testimonials show the person with a star rating (and a photo, if there is one) on the left, and the client's logo on the right (above the name on phones). They can also show a role and date.
- Work: all projects travel along a string on clips, and the filter changes which ones hang there. A three-column grid below can be switched on in the CMS.
- Project pages: one column on light grey with a large top picture, overview, wide pictures and pairs. Text and pictures sit slightly inside the top picture, and projects with one text show what was delivered between their pictures.
- Services, there and on the home page: tall photo cards in an endless moving row. The photo melts into a blur at the bottom, with the list on it. The card colour is gone from the CMS.
- Services: six main services in the row, all services of a discipline when filtered, then "Explore other tools and services" with hosting, e-commerce, SEO and the remaining services. The four process steps are gone from the site and the CMS.
- About opens with a collage of pictures, and the client logos run in three rows. Quotes stand on white cards in an endless row with arrows and dots that slides on by itself and pauses under the pointer; long ones open with “Read more”. A quote written on LinkedIn can link there.
- The current page in the menu is bold with a line in the three logo colours, on every background, instead of red or brown.
- Header slides away while scrolling down and returns on scrolling up, as a compact pane of frosted glass; buttons on clouds are glass too.
- Footer: a card as wide as the page content with evenly spaced columns of links at the right, lower on tablets and with 44px links on phones, standing in a sunlit meadow under the sky instead of black: a hazy field far away, grass full of blue, pink, orange, yellow and a few white flowers, and a few large blurred plants close by. Sky, grass and flowers appear together; on a slow computer sky and grass come first instead of a white footer. No plant appears twice. Each plant sways on its own root as gusts cross the field, further and faster on phones so it shows on a small screen, and all stand still when reduced motion is on. The contact form is on white.
- The line under a page title is larger, as approved in the meeting. Blog posts have a smaller title and a lighter first paragraph.
- Titles no longer break after every word when reduced motion is on.

### Removed
- Clients page. Its logos are on About; the old address forwards there.

### Changed earlier
- The logo keeps its colours on sky, photos and dark sections, with white lettering, instead of turning all white.
- Footer heading is smaller and runs over two wide lines; the rainbow mark beside it is smaller too.
- Half the empty space between sections, on every page.
- More space between the client logos on the home page.
- Home page no longer has the "We sprinkle creativity" statement, and its fields are gone from the CMS.
- Services row on the home page can be dragged with the mouse, in both directions. Its Pause button is gone; the row stops while the pointer is on it.
- The rainbow mark on inner pages and in the footer, the reading bar and the bullets in posts use the exact colours of the logo.
- Page background is pure white instead of cream, with neutral grey lines.
- Header is transparent everywhere, changes between white and dark text to suit the page behind it, and hides while scrolling down.
- Faster, steadier loading: fonts load first, so titles no longer jump, and the film waits until the page is ready.
- Current page is easier to read in the header over clouds, and a project or service page marks its section.
- Service pages have their own search titles and shorter descriptions; post titles are no longer cut short by the site name.
- Long project names no longer run over the picture in "Next project" on phones; a single related project is not stretched.
- Service pages show two project photos side by side instead of artwork on a solid colour. All 15 services now have photos.
- Project pages open on pale clouds with glass panels for the picture, facts, story and next project. The two colour fields of a project are gone from the CMS.
- Work opens with project photos on a turning 3D ring that can be dragged.
- Projects are large covers in two columns; under the pointer the pictures take turns, the name rolls and an arrow appears.
- Blog posts are tall glass covers with a short title and a label, both editable in the CMS.
- Questions are glass cards.
- Home opens on half-parted clouds with a line of text. Moving the mouse or swiping draws a rainbow across the sky; it is bright and passes in front of the clouds; scrolling grows it, then raises the hill with the television. Both texts are editable in the CMS (Home, Opening).
- The sky picture no longer shows streaks at its lower edge, and the clouds have no visible cut line.
- Header: logo in the middle, links on both sides, current page in red.
- Services are tall photo cards with frosted labels; on Home they drift in an endless row right after the film.
- Calmer colours: glass cards for quotes and process, grey client logos, inner pages open on pale clouds.
- The contact form sends its message directly instead of opening the visitor's mail app.
- The real Rainbow Media House logo replaces the drawn mark, also as the browser icon.
- Home shows a selection and links to the full pages. The contact form moved to its own page.

### Added in the Version 7 port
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
- Work: cards on the string no longer vanish for a moment after a click, a drag or when the pointer leaves.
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
