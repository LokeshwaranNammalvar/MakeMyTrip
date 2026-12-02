# MakeMyTrip Playwright Automation

JavaScript end-to-end testing using Playwright and Page Object Model.

## Setup (Node.js 22+)

```sh
npm ci
npx playwright install chromium
```

Copy .env.example to .env locally. Set MMT_ACCOUNT_TEXT to the exact visible signed-in account label on MakeMyTrip. Optionally set GOOGLE_EMAIL and GOOGLE_PASSWORD for automatic entry (quote values containing special characters). Leave both empty to sign in manually. Use only an authorized test account.

```sh
node --env-file=.env scripts/authenticate.cjs
node --env-file=.env node_modules/@playwright/test/cli.js test tests/home/login.spec.js --project=chromium
```

The first command opens a headed browser and attempts Google login. Complete any required verification yourself. Google may reject automated browsers. The script saves state only after checking the account label and absence of the login prompt. The second command verifies session reuse headlessly. Repeat setup if the session expires. Google credentials are not needed for subsequent tests; remove them from .env after setup if desired. Never commit .env or playwright/.auth/user.json, or share authenticated reports. The existing .gitignore excludes both. The Chromium HTTP/2 workaround is retained.

## Framework

- pages/: module-specific page objects
- components/: shared UI components
- tests/: module specs and regression tests
- test-data/: module inputs and shared data
- fixtures/, hooks/: reusable test lifecycle setup
- utils/, constants/, config/: shared helpers and configuration
- docs/: framework guide and test scenarios

Booking automation stops before real payment or booking confirmation. Use authorized testing access. Never commit credentials or real passenger data.

See [framework guide](docs/framework-guide.md) and [test scenarios](docs/test-scenarios.md).
