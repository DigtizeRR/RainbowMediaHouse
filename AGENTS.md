# AGENTS.md — rules for AI coding assistants

Read this first, every session. Then `PRD.md` and the doc that matches your task.

## Project

Marketing site for Rainbow Media House, with its own CMS. Vite + React 19 + TypeScript. Plain CSS. Pages are rendered to HTML; the CMS server is Node without dependencies.
Design source of truth: `Refrence/` (`Rainbow Media House — Version 7/` = current). Never edit files in `Refrence/`.

## Commands

- `npm run dev` — site and CMS (`/admin/`)
- `npm run lint` — must be clean
- `npm test` — CMS server tests, must pass
- `npm run build` — must pass (runs `tsc -b`)

Node lives at `~/.local/node/bin` if `node` is not on `PATH`.

## Rules

1. **Match the reference.** Class names and CSS values come from the V7 `site.css`. Change visuals only with a note in `docs/DECISIONS.md`.
2. **Tokens only.** Colours, fonts, shadows, easing from `src/styles/tokens.css`. No new hex values in components.
3. **Copy lives in `content/*.json`**, described by `src/content/schema.ts`, so editors can change it. Never hardcode new copy in components. Never invent project names, clients, services, metrics, testimonials or dates. Missing or drafted copy → row in `docs/CONTENT.md`.
4. **No dead links.** Every `href` resolves. External links: `target="_blank" rel="noopener"`.
5. **Accessibility is not optional.** Landmarks, `aria-labelledby` on sections, 44px targets, visible focus, keyboard reachable, reduced-motion path for every animation.
6. **Motion:** animate `transform` / `opacity`; respect `prefers-reduced-motion`; pause loops when the tab is hidden.
7. **Small, surgical changes.** No new dependencies without a decision entry. No router: every page is its own HTML document (`src/site/view.ts`, D-012).
8. **Components render on the server too.** Read `window` only in effects or `useSyncExternalStore`.
9. **CMS input is untrusted.** Every save goes through `check`. Never put content into HTML strings.
10. **Mouse-move and scroll effects stay imperative** (`usePointerFx`, `useHeroCamera`) — never put pointer or scroll positions in React state.

## Deploy

- Push to `main` deploys to **staging** (https://staging.rainbowmediahouse.com). See `README.md` → Deploy.
- Production `rainbowmediahouse.com` is a live WordPress site on the same cPanel account. Never deploy to it, write to `public_html`, or add a production job without the owner's explicit go-ahead.
- Never commit credentials or `data/` (CMS editors and keys). The repo is public. FTP credentials live only in GitHub environment secrets.

## Workflow

1. State the plan and acceptance check.
2. Make the change.
3. `npm run lint && npm test && npm run build`.
4. Check it in the browser at 390 and 1440 against the reference.
5. Update `CHANGELOG.md` (Unreleased) and any doc your change makes stale.

## Where things are

See `README.md` → Layout.
