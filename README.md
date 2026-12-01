# EIRA Stocktaking

Mobile-first frontend for inventory stocktaking against an EIRA backend. Pick an inventura, work room by room, scan QR codes, mark items found / missing / moved, and add assets from the master list when something shows up that wasn’t expected.

Built for phones on the floor: bottom nav (Přehled · Inventura · Scan · Majetek · Profil), offline-friendly edits, and a light/dark theme.

<!-- Screenshots: add under docs/ when the redesign is finished. -->

## What it does

- **Přehled** — current inventura, progress, “I’m in this room”, rooms still to walk
- **Inventura** — item feed with filters, sort, quick state actions, notes
- **Scan** — camera QR flow with confirm / move / undo feedback
- **Majetek** — search the full asset register, link into inventura, or create new
- **Profil** — user, theme, inventura display mode, offline download / pending sync
- Proxies same-origin `/api/*` to eira-api inventory (`API_BASE_URL` + `API_INVENTORY_PREFIX`)
- Optional offline queue for state changes when the signal drops

## Stack

- **Frontend:** Next.js 16 (App Router), React 19, Tailwind CSS 4, Yarn
- **Device:** Material Icons Round, `react-qr-barcode-scanner`, HEIC → JPEG via `heic2any`
- **Offline:** IndexedDB wrapper + fetch queue in `src/offline/`
- **Backend (separate):** Spring Boot `eira-api` under `/eira/api/v1.0/inventory/*`

## Setup

Needs Node (LTS fine) and [Yarn](https://yarnpkg.com) 1.x.

```bash
git clone https://github.com/AkiraGold/eira-stocktaking.git
cd eira-stocktaking

yarn install
```

Copy `.env.example` to `.env` (or export when starting) and adjust. See that file for API + brand options.

If `API_BASE_URL` is unset, the server falls back to `http://localhost:8080`.
If `API_INVENTORY_PREFIX` is unset, the default is `/eira/api/v1.0/inventory`.
From the app host, prefer the LAN API URL — the public `https://api.fmdemo…` name often fails hairpin NAT.

Brand colors are the four `THEME_*` vars in `.env` (quote hex — unquoted `#` is a comment). Omit them for default teal. Restart after changing env (no rebuild).

```bash
yarn dev            # http://localhost:3000
```

Token access is expected (HttpOnly `auth_token` cookie; the Next `/api` proxy attaches Bearer upstream). Use the usual EIRA entry link (`/api/auth?token=…`) or paste a token on `/error` when testing. Logout clears the cookie via `DELETE /api/auth`.

## Scripts

```bash
yarn dev
yarn build
yarn start          # production; respects PORT / -p
yarn lint
```

## Layout

```text
src/
  app/                  App Router pages + /api proxy
    (inventory)/        Majetek / base-item detail
    profile/
    stocktakingList/    inventura pick, list, item, scan, link, new
    api/                auth + catch-all proxy to API_BASE_URL
  components/           atoms / molecules / organisms + guards
  contexts/
  hooks/
  offline/              IndexedDB, offline fetch, boot, status
  utils/                states, navigation, theme, images, …
public/
next.config.mjs
package.json
yarn.lock
```

## Deploy

```bash
yarn install
yarn build
```

Ship at least:

- `.next`
- `public`
- `next.config.mjs`
- `package.json`
- `yarn.lock`
- `.env` (or set `API_BASE_URL` / `API_INVENTORY_PREFIX` in the process environment)

```bash
API_BASE_URL=http://192.168.1.191:8080 yarn start
# or systemd: Environment=PORT=3000 Environment=API_BASE_URL=...
```

Changing `API_BASE_URL` or `API_INVENTORY_PREFIX` only needs a process restart, not a rebuild. Browser calls stay on same-origin `/api/*`; the Node server forwards to eira-api.

## License

All rights reserved.
