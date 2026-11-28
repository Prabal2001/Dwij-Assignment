import 'dotenv/config';

const SUPPORTED_BROWSERS = ['chromium', 'firefox', 'webkit'] as const;
type BrowserName = (typeof SUPPORTED_BROWSERS)[number];

function readBrowser(): BrowserName {
    const value = process.env.BROWSER ?? 'chromium';
    if (!SUPPORTED_BROWSERS.includes(value as BrowserName)) {
        throw new Error(`Unsupported BROWSER "${value}". Use one of: ${SUPPORTED_BROWSERS.join(', ')}`);
    }
    return value as BrowserName;
}

export const env = {
    baseUrl: process.env.BASE_URL ?? 'https://www.saucedemo.com',
    browser: readBrowser(),
    password: process.env.SAUCE_PASSWORD ?? 'secret_sauce',
    isCI: Boolean(process.env.CI),
} as const;