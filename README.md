# FridayLedger — Verified Black Friday 2026 Deal Finder

[![make.fun competition](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/AdnanBoot/black-friday-deal-finder-20261127/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/AdnanBoot/black-friday-deal-finder-20261127/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

Built for [black-friday-deal-finder-01](https://make.fun/bounty/black-friday-deal-finder-01) on **Friday, November 27, 2026**.

## What It Is

**FridayLedger** is a zero-dependency static Black Friday 2026 deal finder under `app/` featuring **30 live-verified deals** across 7 categories (`tech`, `gaming`, `home`, `appliances`, `toys`, `fashion`, `beauty`) and 6 major US retailers (`Amazon`, `Best Buy`, `Walmart`, `Target`, `Sephora`, `Ulta`).

Every deal includes:
- Product name, retailer, and direct retailer link
- Sale price, usual price, dollar savings, and percentage off
- Exact verification timestamp (`WIB`, Nov 27, 2026) and source publication
- Honest deal signal (`New low`, `Strong deal`, `Routine sale`, or `Inflated`) with 1-line evidence
- Client-side search, category pills, store filter, minimum discount filter, sorting, hash-based detail routes (`#/deal/<slug>`), and a responsive 390px phone layout.

See [DEALS.md](DEALS.md) for the full live verification trail and source URLs.

## Local Run & Handover

```bash
# Serve locally on http://localhost:8080
node serve.ts

# Generate handover output (app/, screenshots/, dossier.json)
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Structure

- `app/index.html` — Page shell (no external network loads)
- `app/style.css` — Responsive grid, detail view, and 390px mobile styles
- `app/data.js` — 30 verified Black Friday 2026 deals
- `app/filters.js` — Pure search, filter, sort, and discount math
- `app/views.js` — List, filter bar, card, and detail HTML templates
- `app/main.js` — Hash routing, filter state, and DOM wiring
- `serve.ts` — Local static dev server
- `main.ts` — Handover builder using `vendor/makefun-frontend.ts`
