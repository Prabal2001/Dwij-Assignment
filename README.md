# SauceDemo Playwright Tests

Automated UI tests for https://www.saucedemo.com using Playwright Test and TypeScript.

## Setup

```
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

Base URL and browser come from environment variables, or from a `.env` file (see `.env.example`):

| Variable   | Default                               |
|------------|---------------------------------------|
| `BASE_URL` | `https://www.saucedemo.com`           |
| `BROWSER`  | `chromium` (also `firefox`, `webkit`) |

## Structure

- `pages/`: one class per screen, holding its locators and actions
- `fixtures/`: provides the page objects to tests
- `test-data/`: users and login scenarios for the data-driven login test
- `tests/`: the test scenarios

## Locator choice

Locators use SauceDemo's `data-test` attributes via `getByTestId()`, because they exist specifically for testing and don't change when styling, layout or text changes, unlike CSS classes or XPath.
