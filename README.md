# Rainbow Media House — website

Multi-page site in the approved **Version 7** design, with its own CMS. Reference exports live in `Refrence/` (read-only).

## Run

Requires Node 22 (installed at `~/.local/node`; `~/.zshrc` adds it to `PATH`).

```sh
npm install
npm run dev       # site http://localhost:5173, CMS http://localhost:5173/admin/
npm run lint      # oxlint
npm test          # CMS server tests
npm run build     # type-check + production build → build/ (server, CMS) and dist/ (static site)
npm start         # built site + CMS on http://localhost:3000
```

View the original design side by side (static server):

```sh
npx vite preview --outDir "Refrence/Rainbow Media House — Version 7" --port 8000   # http://localhost:8000
```

## CMS

Everything on the site is edited at `/admin/`: posts, projects, services, clients, testimonials, questions, every page's text, menu, footer, logo, film, media.

- **First sign-in:** the server prints a setup code (also in `data/setup-code.txt`). It creates the first editor; add more under Editors.
- **Edit locally:** `npm run dev`, change content, Save. Saves land in `content/` as ordinary file changes. Commit and push to publish to staging. The GitHub repo is public, so drafts are visible there.
- **Drafts:** switch off Published. The item stays off the site but shows in Preview.
- **History:** every save keeps the version it replaces (last 50 per document).
- **Add a field:** one line in `src/content/schema.ts`. It appears in the CMS, the types and the server check. On a hosted CMS the field starts empty, so fill it in after the deploy.

### Host the CMS

Needs Node 22.18 or newer (cPanel → Setup Node.js App). `build/` has no dependencies to install.

1. Upload `build/` and `content/` side by side. Startup file: `build/server/main.js`.
2. Set `DATA_DIR` to a folder outside the web root and outside the deploy, for example `/home/rainbowm/cms-data`. First start copies `content/` there; later deploys never overwrite it. Back this folder up.
3. Set `NOINDEX=1` on staging. The host sets `PORT`.
4. HTTPS only. The session cookie is marked Secure when the proxy sends `X-Forwarded-Proto: https`.
5. Open `/admin/` and enter the code from `DATA_DIR/private/setup-code.txt`.

Once the CMS is hosted, the server renders the pages from `DATA_DIR`. Stop the static upload to the same address, or it will show the older content from the repo.

## Deploy

| Environment | URL | How |
|---|---|---|
| Staging | https://staging.rainbowmediahouse.com (alias: https://preview.rainbowmediahouse.com) | Automatic on every push to `main` |
| Production | https://rainbowmediahouse.com | **Not automated.** Still the WordPress site; untouched by CI. |

Pipeline: `.github/workflows/ci-cd.yml`

1. Every push and pull request: `npm ci` → `npm run lint` → `npm test` → `npm run build`.
2. Push to `main` (or **Actions → CI/CD → Run workflow** on `main`): uploads the Node app (site and CMS) to staging over FTPS, restarts it and checks that it answers.

CMS on staging: https://staging.rainbowmediahouse.com/admin/

- The app is defined in cPanel → **Setup Node.js App**: Node 22, root `staging.rainbowmediahouse.com/app`, startup file `build/server/main.js`, variables `DATA_DIR=/home/rainbowm/rainbow-cms-data` and `NOINDEX=1`.
- Content, uploads, editors and old versions live in `DATA_DIR`, outside the folder that deploys can reach. `content/` in this repo only filled it on the first start: **changing `content/` here does not change staging.** Edit in the CMS.
- Backup: a daily cron job keeps 14 days of `DATA_DIR` in `/home/rainbowm/rainbow-cms-backups`. To restore, stop the app, unpack the archive in `/home/rainbowm`, start the app.
- The contact form mails the address in the CMS (**Site settings → Email**) through the server's `/usr/sbin/sendmail`. At most 30 messages an hour, against spam. `npm run dev` prints messages instead of sending them.
- Locked out: delete `private/users.json` in `DATA_DIR`, open `/admin/`, and use the code from `private/setup-code.txt`.

Details:
- Host: cPanel account `rainbowm` on `s11776.bom1.stableserver.net`. Staging docroot `/home/rainbowm/staging.rainbowmediahouse.com`.
- FTP account `deploy-staging@rainbowmediahouse.com` is jailed to the staging folder; it cannot reach the WordPress site or the other domains on the account.
- Credentials live in the GitHub **staging** environment secrets (`STAGING_FTP_USERNAME`, `STAGING_FTP_PASSWORD`). Only `main` may deploy to that environment.
- `deploy/staging/` holds `.htaccess` (Node app settings from cPanel, HTTPS redirect, `noindex`, redirects from the WordPress addresses), `robots.txt` (disallow all) and `assemble.sh`, which collects the upload.
- Uploads are incremental: the action keeps `.ftp-deploy-sync-state.json` on the server and only sends changed files. Files it did not upload (cPanel's `.user.ini`, `php.ini`, `cgi-bin/`) are left alone.

Rotate the FTP password: cPanel → FTP Accounts → `deploy-staging` → Change Password, then update `STAGING_FTP_PASSWORD` in GitHub → Settings → Environments → staging.

## Layout

```
content/               all site content as JSON + uploads/ (edited by the CMS)
src/
  content/             fields.ts (field kinds, checks) and schema.ts (what can be edited)
  site/                view.ts (addresses → page data), render.tsx (page → HTML, SEO tags, sitemap)
  pages/               one file per kind of page
  components/          shared sections (hero/ holds the film controls)
  hooks/               hero camera, nav mode, pointer label and picture, reduced motion, tab hidden
  styles/              tokens.css → base.css → nav/hero/sections/pages.css → motion.css
admin/                 the CMS screens
server/                CMS API, sign-in, content files, uploads; export.ts writes dist/
deploy/staging/        server config and the script that collects the upload
.github/workflows/     CI/CD
docs/                  audit, design system, content register, decisions, roadmap, QA
```

## Docs

| File | What |
|---|---|
| `PRD.md` | Scope, requirements, acceptance |
| `AGENTS.md` | Rules for AI coding assistants on this repo |
| `CHANGELOG.md` | Release notes |
| `docs/AUDIT_MULTIPAGE.md` | Audit and plan for separate pages, live content and the CMS |
| `docs/AUDIT_V7.md` | V7 reference audit and plan: findings, fixed vs flagged |
| `docs/AUDIT_V6.md` | Previous design, history only |
| `docs/DESIGN_SYSTEM.md` | Tokens, type, motion, breakpoints |
| `docs/CONTENT.md` | Placeholders and missing assets |
| `docs/DECISIONS.md` | Why things are the way they are |
| `docs/ROADMAP.md` | Phases |
| `docs/QA_CHECKLIST.md` | Manual test pass |
