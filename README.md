# SauceDemo Playwright Tests + Data Comparison

- **Part 1** (`part1/`): UI tests for https://www.saucedemo.com in Playwright + TypeScript. Requires Node.js 18+.
- **Part 2** (`part2/`): a Python function that compares two lists of records by a key column. Requires Python 3.9+.

## Part 1: Install and run

```
cd part1
npm install    # also downloads the Playwright browsers
npm test
```

Also available: `npm run test:headed` and `npm run report` (HTML report with failure screenshots and traces). `BASE_URL` and `BROWSER` (`chromium`/`firefox`/`webkit`) can be set in the environment or in a `.env` file (see `.env.example`).

What the tests cover:
- **Login:** a valid login, a locked-out user and a wrong password
- **Slow user:** `performance_glitch_user` still reaches the products
- **Sorting:** price low to high
- **Checkout:** item total and final total for two products

## Part 2: Install and run

From the project root:

```
pip install -r part2/requirements.txt
python part2/compare.py    # result for the sample data
python -m pytest part2     # unit tests
```

### Expected result for the sample data

```
Missing (in expected, not in actual): P1004
Unexpected (in actual, not in expected): P1006
Mismatched fields:
  P1003  premium: expected '980.00', actual '890.00'
  P1005  status: expected 'Active', actual 'Cancelled'
```

P1001 and P1002 are not reported. Their values differ only in number format (`1500.00` vs `1500`) or letter case (`Active` vs `active`). Row order doesn't matter, because rows are matched by `policy_id`.

## Folder structure and why

```
part1/
  pages/       one Page Object per screen (locators + actions)
  fixtures/    hands the page objects to tests
  test-data/   users, login scenarios, checkout customer
  tests/       one spec per feature
  utils/       shared price parser
part2/
  compare.py, test_compare.py, data/ (sample CSVs)
```

- Each part has its own folder and dependencies, because they use different languages and share no code.
- Page Objects keep all locators in one place, so a UI change means editing one class, and tests read as user steps.
- Test data is kept apart from test logic, so the login tests are data-driven: adding a case means adding a row of data.

## Part 1: Locator and wait strategy

**Locators:**
- Locators use SauceDemo's `data-test` attributes through `getByTestId()`. The config sets `testIdAttribute: 'data-test'`. These attributes exist for testing, so they don't change when styling or text changes.
- To act on one product in a list, the card is found by its name and then the button by role: `getByTestId('inventory-item').filter({ hasText: name }).getByRole('button', { name: 'Add to cart' })`. This doesn't depend on product order.
- CSS classes, XPath and `nth()` indexes are avoided, because they break easily.

**Waits:**
- There are no fixed sleeps.
- Actions rely on Playwright's auto-waiting.
- Checks use retrying assertions (`toHaveURL`, `toBeVisible`, `toHaveText`).
- Only the `performance_glitch_user` test gets a longer timeout (15s), so the other tests still fail fast.

## Assumptions

- The SauceDemo logins (password `secret_sauce`) are public practice credentials, so they are kept in `test-data/users.ts`.
- The tax rate isn't specified, so the checkout test only checks that item total = sum of prices and total = item total + tax, to 2 decimal places.
- Prices are read from the page during the test, not hard-coded.
- Part 2:
  - numbers are compared as numbers, so `1500` = `1500.00`
  - text is compared ignoring case and surrounding spaces
  - the columns compared are those in the expected data
  - a duplicate key raises a `ValueError`

## What I would improve with more time

- A GitHub Actions workflow that runs both parts.
- Run all three browsers in one run using Playwright `projects`.
- Log in once and reuse the session with `storageState`.
- More tests: the other sort options, removing items from the cart, checkout form errors, finishing the order, and the other SauceDemo users.
- Part 2:
  - command-line arguments for the file paths and key column
  - report columns that exist in actual but not in expected
  - JSON output

## AI tools used

- **Claude Code:** used to review the code and to write and polish this README. I wrote the test and comparison code myself and checked every suggestion before keeping it.
