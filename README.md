# Rainbow Media House — website

React port of the approved **V6 Home** design. Reference exports live in `Refrence/` (read-only).

## Run

Requires Node 22 (installed at `~/.local/node`; `~/.zshrc` adds it to `PATH`).

```sh
npm install
npm run dev       # http://localhost:5173
npm run lint      # oxlint
npm run build     # type-check + production build → dist/
npm run preview   # serve dist/
```

View the original designs side by side:

```sh
cd Refrence && python3 -m http.server 8000   # open http://localhost:8000/#v6
```

## Layout

```
src/
  App.tsx              root: .v6 wrapper, menu state, global effects
  content/site.ts      ALL copy, links, projects, clients, FAQ
  components/          one file per section (hero/ holds cloud art data)
  hooks/               reveal, nav compact, active section, drag rail, pointer fx, tab hidden
  styles/              tokens.css → base.css → nav/hero/sections.css
  assets/              hero photo, fonts (from the V6 bundle)
docs/                  audit, design system, content register, decisions, roadmap, QA
```

## Docs

| File | What |
|---|---|
| `PRD.md` | Scope, requirements, acceptance |
| `AGENTS.md` | Rules for AI coding assistants on this repo |
| `CHANGELOG.md` | Release notes |
| `docs/AUDIT_V6.md` | V6 reference audit: findings, fixed vs flagged |
| `docs/DESIGN_SYSTEM.md` | Tokens, type, motion, breakpoints |
| `docs/CONTENT.md` | Placeholders and missing assets |
| `docs/DECISIONS.md` | Why things are the way they are |
| `docs/ROADMAP.md` | Phases |
| `docs/QA_CHECKLIST.md` | Manual test pass |
