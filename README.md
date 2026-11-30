# SauceDemo Playwright Tests + Data Comparison

- **Part 1:** automated UI tests for https://www.saucedemo.com, using Playwright Test and TypeScript (`part1/`).
- **Part 2:** a Python function that compares two lists of records by a key column (`part2/`).

## Requirements

- Node.js 18 or newer (Part 1)
- Python 3.9 or newer (Part 2)

## Part 1: Install and run

From the project root:

```
cd part1
npm install    # also downloads the Playwright browsers (postinstall step)
npm test       # runs all tests headless
```

Other options:

```
npm run test:headed      # with a visible browser
npm run report           # open the HTML report (includes screenshots and traces of failures)
```

### Configuration

Base URL and browser come from environment variables, or from a `.env` file in `part1/` (see `part1/.env.example`):

| Variable   | Default                               |
|------------|---------------------------------------|
| `BASE_URL` | `https://www.saucedemo.com`           |
| `BROWSER`  | `chromium` (also `firefox`, `webkit`) |

### What is tested

| File | Scenario |
|------|----------|
| `login.spec.ts` | Standard user logs in; locked-out user and wrong password show the correct error (data-driven from `test-data/users.ts`) |
| `slow_user.spec.ts` | `performance_glitch_user` still reaches the product list |
| `sort.spec.ts` | "Price (low to high)" lists products in ascending price order |
| `checkout.spec.ts` | With two products in the cart, the overview's item total equals the sum of their prices, and total = item total + tax |

## Part 2: Install and run

From the project root:

```
pip install -r part2/requirements.txt
python part2/compare.py    # prints the result for the sample data
python -m pytest part2     # runs the unit tests
```

`compare_records(expected, actual, key)` in `part2/compare.py` compares two lists of records by a key column. It returns the missing keys, unexpected keys and mismatched fields, and never prints. `load_csv` reads the sample files in `part2/data/`, and `format_report` turns the result into readable text.

### Expected result for the sample data

Output of `python part2/compare.py`:

```
Missing (in expected, not in actual): P1004
Unexpected (in actual, not in expected): P1006
Mismatched fields:
  P1003  premium: expected '980.00', actual '890.00'
  P1005  status: expected 'Active', actual 'Cancelled'
```

Why each row is or is not a difference:

| Key   | Reported?          | Why |
|-------|--------------------|-----|
| P1001 | No                 | `1500.00` vs `1500` are the same number, and `Active` vs `active` differ only in letter case. |
| P1002 | No                 | `Ravi Kumar` vs `ravi kumar` differ only in letter case, and `2200.50` vs `2200.5` are the same number. |
| P1003 | Yes: `premium`     | `980.00` vs `890.00` are different numbers. |
| P1004 | Yes: missing       | It is in `expected.csv` but not in `actual.csv`. |
| P1005 | Yes: `status`      | `Active` vs `Cancelled` are different values. |
| P1006 | Yes: unexpected    | It is in `actual.csv` but not in `expected.csv`. |

The rows are in a different order in the two files. This doesn't affect the result, because rows are matched by `policy_id`, not by position.

## Folder structure and why

```
.
├── part1/                    Part 1: Playwright + TypeScript
│   ├── pages/                one Page Object per screen: its locators and actions
│   ├── fixtures/pages.ts     gives the page objects to tests as Playwright fixtures
│   ├── test-data/users.ts    users, login scenarios and checkout customer
│   ├── tests/                one spec file per feature
│   ├── utils/price.ts        shared "$29.99" → 29.99 parser
│   ├── playwright.config.ts  base URL, browser, reporters, screenshots/traces
│   └── .env.example          sample configuration
└── part2/                    Part 2: Python
    ├── compare.py            compare_records, load_csv, format_report
    ├── test_compare.py       pytest unit tests
    └── data/                 sample expected.csv and actual.csv
```

- **Each part has its own folder** with its own dependencies (`package.json` vs `requirements.txt`). They use different languages and share no code, so either can be installed and run without the other.
- **Page Objects (`pages/`)** keep locators in one place. If SauceDemo changes a screen, only one class needs updating, and the tests read as user steps (`loginPage.login(...)`) instead of selectors.
- **Fixtures (`fixtures/`)** create the page objects for each test, so tests don't repeat `new LoginPage(page)`.
- **Test data (`test-data/`)** is kept apart from test logic. The login tests loop over `loginScenarios`, so adding a case means adding data, not code.
- **`utils/`** holds logic used by more than one page (price parsing is used on both the inventory and checkout overview pages).

## Part 1: Locator and wait strategy

### Locator choice

All locators are defined in the Page Objects in `part1/pages/`, so tests never contain selectors.

- **First choice: `data-test` attributes via `getByTestId()`.** SauceDemo puts a `data-test` attribute on every element the tests use (for example `username`, `login-button`, `inventory-item-price`, `checkout`). `playwright.config.ts` sets `testIdAttribute: 'data-test'`, so `page.getByTestId('login-button')` finds `[data-test="login-button"]`. These attributes exist only for testing, so they don't change when styling, layout or wording changes.
- **Inside a list: filter by visible text, then use role.** To act on one product, the card is found by its name and the button inside it by its role:
  `getByTestId('inventory-item').filter({ hasText: 'Sauce Labs Backpack' }).getByRole('button', { name: 'Add to cart' })`.
  This targets the product by name rather than by position, so it still works if the product order changes.
- **Avoided: CSS classes, XPath and `nth()` indexes.** Classes such as `.btn_primary` are for styling and can change at any time. XPath and index-based locators break when the page structure or item order changes.

### Wait strategy

There are no fixed sleeps (`waitForTimeout`) anywhere.
- Actions (`click`, `fill`, `selectOption`) use Playwright's auto-waiting: they wait until the element is attached, visible, stable and enabled.
- Checks use web-first assertions (`toHaveURL`, `toBeVisible`, `toHaveText`), which retry until they pass or time out. For example, `expectLoaded()` waits for both the inventory URL and the product list before a test continues, and the cart badge is checked with `toHaveText('2')` before going to the cart.
- `performance_glitch_user` is deliberately slow to log in. Instead of raising the timeout for every test, only that test's `expectLoaded(15_000)` gets a longer timeout. Other tests still fail fast if something is wrong.
- Screenshots and traces are kept on failure (`screenshot: 'only-on-failure'`, `trace: 'retain-on-failure'`), so flaky timing can be investigated from the HTML report.

## Assumptions

- The SauceDemo credentials (`standard_user`, `locked_out_user`, `performance_glitch_user`, password `secret_sauce`) are public practice credentials shown on the login page, so they are kept in `test-data/users.ts`. No other secrets are needed. `.env` is git-ignored in case anyone adds one.
- Checkout: the tax rate isn't specified, so the test checks that total = item total + tax and that item total = the sum of the chosen products' prices, without hard-coding a tax value. Amounts are compared to 2 decimal places (`toBeCloseTo`) to avoid floating-point rounding errors.
- Expected prices are read from the inventory page during the test rather than hard-coded, so the test still works if SauceDemo changes its prices.
- Sorting: "ascending" is checked against the prices as numbers, not as text.
- 15 seconds is enough for `performance_glitch_user` to log in. It usually takes about 5 seconds.
- Part 2:
  - Rows are matched by the key column (`policy_id` for the sample data), so row order doesn't matter.
  - Values that parse as numbers are compared as numbers (`1500` = `1500.00`).
  - Text is compared ignoring letter case and surrounding spaces (`Active` = ` active `).
  - The columns compared are those in the expected data. A column missing from an actual row counts as empty.
  - A duplicate key in either input is treated as bad input and raises a `ValueError` naming the key, since it is not clear which row should be compared.

## What I would improve with more time

- **CI:** a GitHub Actions workflow that runs both parts on every push and uploads the Playwright HTML report as an artifact.
- **Cross-browser:** use Playwright `projects` to run Chromium, Firefox and WebKit in one run, instead of choosing one with `BROWSER`.
- **Faster setup:** log in once and reuse the session with `storageState`, instead of logging in through the UI before each sorting and checkout test.
- **More coverage:**
  - the other sort options (name A–Z/Z–A, price high to low)
  - removing items from the cart
  - checkout form validation errors (empty first name, last name or postal code)
  - finishing the order
  - the other SauceDemo users (`problem_user`, `error_user`, `visual_user`)
- **Sorting check:** read the prices inside a retrying assertion (`expect.poll`), so the check can't run before the list has re-rendered.
- **Part 2:**
  - command-line arguments for the file paths and key column
  - report columns that exist in actual but not in expected
  - an optional numeric tolerance
  - a JSON output option for use in pipelines
- **Tooling:** ESLint and Prettier for both parts, and remove the unused `cross-env` dependency.

## AI tools used

- **Claude Code:** used to review the code and to write and polish sections of this README. I wrote the test and comparison code myself, and checked every AI suggestion before keeping it.
