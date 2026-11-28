# MakeMyTrip Playwright Automation

JavaScript end-to-end testing using Playwright and Page Object Model.

## Setup

```sh
npm ci
npx playwright install
npx playwright test --project=chromium
npx playwright show-report
```

The existing example tests are installation checks, not MakeMyTrip tests.

## Framework

- `pages/`: module-specific page objects
- `components/`: shared UI components
- `tests/`: module specs and regression tests
- `test-data/`: module inputs and shared data
- `fixtures/`, `hooks/`: reusable test lifecycle setup
- `utils/`, `constants/`, `config/`: shared helpers and configuration
- `docs/`: framework guide and test scenarios

## Roadmap

Framework configuration, Home Page, Flights, Hotels, Homestays, Trains, Buses, Cabs, Holiday Packages, Forex, Travel Insurance, other verified modules, regression and CI.

Booking automation stops before real payment or booking confirmation. Use authorized testing access. Never commit credentials or real passenger data.

See [framework guide](docs/framework-guide.md) and [test scenarios](docs/test-scenarios.md).
