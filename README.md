# EIRA Stocktaking

Mobile-first frontend for inventory stocktaking against an EIRA backend. Pick an inventura, work through the item list, scan QR codes, mark items found / missing / moved, and add or link assets when something unexpected shows up.

Built for phones on the floor: home hub for the current inventura, scan / list / majetek flows, and a light settings panel (display mode, page size, etc.).

## What it does

- **Home** — current inventura, jump into list / scan, find or add assets, settings + logout
- **Inventura** — item feed with filters, sort, quick state actions, notes, location
- **Scan** — camera QR flow with confirm / move / undo-style feedback
- **Majetek** — search the asset register, link into inventura, or create new
- Proxies same-origin `/api/*` to eira-api inventory (`API_BASE_URL` + `API_INVENTORY_PREFIX`)

## Stack

- **Frontend:** Next.js 15 (App Router), React 19, Tailwind CSS 3, Yarn
- **Device:** Material Icons Round, `react-qr-barcode-scanner`, HEIC → JPEG via `heic2any`
- **Backend (separate):** Spring Boot `eira-api` under `/eira/api/v1.0/inventory/*`

## Setup

Needs Node (LTS fine) and [Yarn](https://yarnpkg.com) 1.x.

```bash
git clone https://github.com/AkiraGold/eira-stocktaking.git
cd eira-stocktaking

yarn install
```

Create `.env` (or export when starting):

```env
API_BASE_URL="http://192.168.1.191:8080"
API_INVENTORY_PREFIX="/eira/api/v1.0/inventory"

# local eira-api
#API_BASE_URL="http://localhost:8080"
```

If `API_BASE_URL` is unset, the server falls back to `http://localhost:8080`.
If `API_INVENTORY_PREFIX` is unset, the default is `/eira/api/v1.0/inventory`.

```bash
yarn dev            # http://localhost:3000
```

Token access is expected (cookie / auth guard). Use the usual EIRA entry link (`/api/auth?token=…`) or the token flow on `/error` when testing.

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
    stocktakingList/    inventura pick, list, item, scan, link, new
    api/                auth + catch-all proxy to API_BASE_URL
  components/           atoms / molecules / organisms + guards
  contexts/
  hooks/
  utils/                states, navigation, cache, images, …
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
