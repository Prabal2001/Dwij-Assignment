import { defineConfig } from '@playwright/test';
import { env } from './config/env';

export default defineConfig({
    testDir: './tests',
    fullyParallel: true,
    forbidOnly: env.isCI,
    reporter: [['list'], ['html', { open: 'never' }]],
    use: {
        baseURL: env.baseUrl,
        browserName: env.browser,
        testIdAttribute: 'data-test',
        screenshot: 'only-on-failure',
        trace: 'retain-on-failure',
    },
});