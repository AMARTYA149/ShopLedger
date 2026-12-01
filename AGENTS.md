# Repository Guidelines

## Project Structure & Module Organization

This is a small Node.js/Express point-of-sale app. `server.js` wires middleware, static assets, API routers, and the printable invoice endpoint. HTTP handlers live in `routes/`; business logic is in `lib/` (pricing, GST, coupons, inventory, orders, Khata, reports, invoice rendering, dates, and JSON storage). Shop defaults and tax/coupon settings are in `config.js`. The browser UI is under `public/` (`index.html`, `js/app.js`, `css/style.css`). Runtime records are stored in `data/db.json`; the architecture overview is `docs/architecture.svg`. There is currently no test directory.

## Build, Test, and Development Commands

- `npm start` — start the local Express server on port 3000, or `PORT` if set.
- `npm test` — currently a placeholder that prints “no test specified” and exits with failure; no test suite is configured.

There is no build, lint, or formatting script. Do not treat a successful installation as verification; manually check the affected route and UI paths until automated tests are added.

## Coding Style & Naming Conventions

Match the existing CommonJS JavaScript style: two-space indentation, single-quoted strings, semicolons, and `var` declarations. Use lower-case filenames such as `lib/pricing.js`; exported functions use descriptive camelCase names (for example, `computeTotals`). Keep route handlers focused on request validation and orchestration, and put reusable business rules in `lib/`. Preserve the existing JSON data shape when changing persistence logic.

## Testing Guidelines

No framework, test files, or coverage target is present. For a change, add focused tests if introducing a test framework, especially around monetary rounding, GST slab selection, coupon limits, stock availability, and Khata balance changes. Until then, document manual verification steps in the pull request. `npm test` does not run tests.

## Commit & Pull Request Guidelines

Recent history uses short, descriptive, lower-case subjects (for example, `support hsn gst slabs and coupon maxDiscount caps`); no formal prefix convention is evident. Keep commits similarly specific. Pull requests should explain the behavior change, list verification performed, link related issues where applicable, and include screenshots for visible UI changes. Call out any migration or `data/db.json` impact.

## Security & Configuration

Do not commit credentials or real customer data. Review `config.js` before deployment: it contains shop configuration and a hard-coded admin key. Changes to JSON persistence should account for backup and concurrent-write risks.
