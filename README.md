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

## Deploy

| Environment | URL | How |
|---|---|---|
| Staging | https://staging.rainbowmediahouse.com (alias: https://preview.rainbowmediahouse.com) | Automatic on every push to `main` |
| Production | https://rainbowmediahouse.com | **Not automated.** Still the WordPress site; untouched by CI. |

Pipeline: `.github/workflows/ci-cd.yml`

1. Every push and pull request: `npm ci` → `npm run lint` → `npm run build`.
2. Push to `main` (or **Actions → CI/CD → Run workflow** on `main`): uploads `dist/` to staging over FTPS.

Details:
- Host: cPanel account `rainbowm` on `s11776.bom1.stableserver.net`. Staging docroot `/home/rainbowm/staging.rainbowmediahouse.com`.
- FTP account `deploy-staging@rainbowmediahouse.com` is jailed to the staging folder; it cannot reach the WordPress site or the other domains on the account.
- Credentials live in the GitHub **staging** environment secrets (`STAGING_FTP_USERNAME`, `STAGING_FTP_PASSWORD`). Only `main` may deploy to that environment.
- `deploy/staging/` holds server files added at deploy time: `.htaccess` (HTTPS redirect, `noindex`, no-cache HTML), `assets.htaccess` (1-year immutable cache for hashed files), `robots.txt` (disallow all).
- Uploads are incremental: the action keeps `.ftp-deploy-sync-state.json` on the server and only sends changed files. Files it did not upload (cPanel's `.user.ini`, `php.ini`, `cgi-bin/`) are left alone.

Rotate the FTP password: cPanel → FTP Accounts → `deploy-staging` → Change Password, then update `STAGING_FTP_PASSWORD` in GitHub → Settings → Environments → staging.

## Layout

```
src/
  App.tsx              root: .v6 wrapper, menu state, global effects
  content/site.ts      ALL copy, links, projects, clients, FAQ
  components/          one file per section (hero/ holds cloud art data)
  hooks/               reveal, nav compact, active section, drag rail, pointer fx, tab hidden
  styles/              tokens.css → base.css → nav/hero/sections.css
  assets/              hero photo, fonts (from the V6 bundle)
deploy/staging/        server config copied into dist/ on deploy
.github/workflows/     CI/CD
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
