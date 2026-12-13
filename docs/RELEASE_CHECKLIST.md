# Release Checklist (`v2.0.0-frontend`)

- [x] `npm run lint` passes with zero errors (`angular-eslint`)
- [x] `npm test` passes all 58 test files / 142 unit & integration tests
- [x] Coverage meets targets (`>= 70%` overall at `71.14%` lines)
- [x] `npm run build` succeeds (`785.05 kB` raw / `174.22 kB` transfer initial, 23 lazy chunks)
- [x] `npm run e2e` passes all 5 Playwright smoke flows against the production bundle
- [x] `npm run docs:api` generates `docs/api-contract.md` (81 endpoints across 20 resources)
- [x] `docs/data-model.md`, `docs/ARCHITECTURE.md`, `docs/DEMO.md`, and `README.md` complete
- [x] QA audits complete: `docs/QA-responsive.md`, `docs/QA-a11y.md`, `docs/QA-states.md`
- [x] No `any`, `TODO`, or `console.log` in application code
- [x] All sessions S0.1 through S11.2 marked `[x]` in `docs/PROGRESS.md`
- [x] Local git tag `v2.0.0-frontend` created (not pushed)
