# taxiterminalen (Frontend)

Angular 21 membership & events SPA for taxiterminalen.

## Scripts

- `npm start` — local dev server (`http://localhost:4200`)
- `npm run build:prod` — production build
- `npm run build:stage` — staging build (HTTPS API)
- `npm test` — Vitest unit tests

## Environments

- `src/environments/environment.ts` — local API
- `src/environments/environment.stage.ts` — staging
- `src/environments/environment.prod.ts` — production

## Notes

- Auth uses Bearer JWT in `localStorage` (`access_token`) with client-side `exp` checks.
- Public contact form posts to `POST /api/contact`.
- i18n JSON lives in `public/i18n/{da,en}.json`.
