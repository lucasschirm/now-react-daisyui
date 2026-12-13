import { defineConfig, devices } from '@playwright/test'
import { AUTH_FILE, CHROMIUM_PATH, DEFAULT_BASE_URL, baseUrl, isInstanceUrl } from './e2e/helpers'

// Browser suite. See docs/e2e.md.
//
// Without E2E_BASE_URL the suite starts the local dev server with `pnpm dev`. That needs now-sdk instance
// credentials (SN_SDK_KEY_SOURCE and SN_SDK_ENCRYPTION_KEY), because the dev server proxies to the instance.
// With E2E_BASE_URL set to an instance's showcase page, the suite logs in first (see e2e/global-setup.ts).
const explicitBaseUrl = process.env.E2E_BASE_URL
const instance = isInstanceUrl(explicitBaseUrl)

export default defineConfig({
    testDir: 'e2e',
    fullyParallel: true,
    workers: 4,
    retries: 0,
    reporter: 'list',
    globalSetup: './e2e/global-setup.ts',
    use: {
        baseURL: baseUrl(),
        launchOptions: CHROMIUM_PATH ? { executablePath: CHROMIUM_PATH } : {},
        // Only an instance needs the saved login. global-setup.ts writes this file.
        storageState: instance ? AUTH_FILE : undefined,
    },
    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
    ],
    webServer: explicitBaseUrl
        ? undefined
        : {
              command: 'pnpm dev',
              url: DEFAULT_BASE_URL,
              reuseExistingServer: true,
              timeout: 240_000,
          },
})
