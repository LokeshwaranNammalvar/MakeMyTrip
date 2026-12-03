# MakeMyTrip Playwright Automation

JavaScript guest-mode testing with Playwright and Page Object Model.

## Setup

```sh
npm ci
npx playwright install chromium
npm test -- --headed
```

Run the homepage smoke test with `npm test -- tests/home/home.spec.js --headed`.
Open the report with `npx playwright show-report`.
No credentials or saved session are required. BASE_URL can be set in the shell; .env.example is optional and is not automatically loaded.

## Scope

Dismiss the optional login popup, then test public flight search. OTP and Google login are deferred due to observed Continue-button failures and Google security restrictions. Navigation timeouts remain under investigation. The guest smoke test and popup locator require live verification. No real bookings or payments.

See [framework guide](docs/framework-guide.md) and [test scenarios](docs/test-scenarios.md).
