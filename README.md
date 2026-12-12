# Wiildhouse Logistics — Courier Operations Demo

A self-contained demo web app for **Wiildhouse Logistics LLC**, a family-owned courier and last-mile delivery company based in **Glen Burnie, MD**.

The app is a working operations dashboard for tracking **contracts**, **packages/deliveries**, **clients**, **drivers**, and **quote requests**, plus a customer-facing tracking page.

## Run it

No build step, no server, no dependencies.

1. Open `index.html` in Chrome, Edge, or Firefox.
2. That's it. Demo data is generated on first load and saved in your browser.

Optional local server (recommended if your browser blocks local storage on `file://`):

```powershell
cd wiildhouse-logistics
python -m http.server 8080
# then open http://localhost:8080
```

## What's inside

- **Dashboard** — signed contracts, packages in transit, deliveries today, 30-day revenue, on-time rate, a 7-day delivery chart, fleet status, renewals, exceptions, and the quote inbox.
- **Deliveries** — searchable/filterable delivery board with statuses: Scheduled → Picked up → In transit → Delivered (or Exception). Open any row for the route, driver, fee, package details, and a live event timeline. Status changes update the dashboard instantly.
- **Contracts** — full contract register with Draft, Awaiting signature, Signed, and Expired states. Send a contract for signature, complete a demo typed e-signature, or renew a term by 12 months.
- **Clients** — business/individual profiles with contacts, addresses, signed-contract counts, delivery history, and 30-day spend.
- **Tracking & quotes** — customer tracking lookup with route progress and timeline, a sample tracking-number picker, and a quote request form that drops leads into the dashboard quote inbox.
- **Settings** — edit company profile (name, tagline, bio, phone, email, hours), export/import a JSON backup, and reset demo data.

## Demo flows to try

1. **Dispatch a package:** `Deliveries` → `+ New delivery` → pick a client (client, contract, pickup address and per-delivery fee auto-fill) → create it, then open the row and advance it to Delivered.
2. **Sign a contract:** `Contracts` → open `WHC-2026-019` (Harborview) → `Sign contract` → type a name, check the terms box, sign.
3. **Track a package:** `Tracking & quotes` → click a live tracking number → see the route and timeline.
4. **Collect a quote:** submit the quote form, then check the quote inbox on the dashboard.
5. **Reset the demo:** `Settings` → `Reset demo data`.

## Branding

- Logo / profile picture: `assets/pfp.jpg`
- Banner: `assets/banner.png`

Replace those two files to rebrand the demo. The interface uses the neon green, purple, and cyan palette from the banner.

## Notes

- This is a front-end demo. There is **no backend, login, payments, or real email/SMS**. Quotes and e-signatures are recorded locally for demonstration.
- All data lives in the browser's `localStorage` under `wiildhouse-demo-v1`. Use **Settings → Export JSON backup** to save a copy.
- Demo seed data is regenerated relative to the current date, so the board always looks current.

## Files

```
index.html          App shell
css/base.css        Layout, navigation, components, modals
css/views.css       Dashboard, tables, tracking and page styles
js/seed.js          Demo data generator (clients, contracts, deliveries, quotes)
js/store.js         Data store, formatting and shared selectors
js/views.js         Page renderers
js/modals.js        Detail views, forms and e-signature modal
js/app.js           Router, actions, form handling and persistence
assets/             pfp.jpg + banner.png
```
