# SauceDemo Playwright Tests

Automated UI tests for https://www.saucedemo.com using Playwright Test and TypeScript.
All Part 1 code lives in the `part1/` folder; run the commands below from inside it.

## Setup

```
cd part1
npm install
npx playwright install
```

## Run

```
npm test                 # all tests, headless
npm run test:headed      # with a visible browser
npm run report           # open the HTML report (includes screenshots of failures)
```

## Configuration

Base URL and browser come from environment variables, or from a `.env` file in `part1/` (see `part1/.env.example`):

| Variable   | Default                               |
|------------|---------------------------------------|
| `BASE_URL` | `https://www.saucedemo.com`           |
| `BROWSER`  | `chromium` (also `firefox`, `webkit`) |

## Structure

- `part1/pages/`: one class per screen, holding its locators and actions
- `part1/fixtures/`: provides the page objects to tests
- `part1/test-data/`: users, login scenarios and checkout customer
- `part1/tests/`: the test scenarios
- `part1/utils/`: shared price parser

## Locator choice

Locators use SauceDemo's `data-test` attributes via `getByTestId()`, because they exist specifically for testing and don't change when styling, layout or text changes, unlike CSS classes or XPath.
