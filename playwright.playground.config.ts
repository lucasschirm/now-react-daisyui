import { defineConfig, devices } from '@playwright/test'
import { CHROMIUM_PATH } from './e2e/helpers'

// Playground suite: no instance, no credentials. See docs/playground.md.
// CI runs the built copy (vite preview) because CI is set; locally the dev server runs.
const PORT = Number(process.env.PLAYGROUND_PORT ?? 5173)
const BASE_URL = `http://localhost:${PORT}/`

export default defineConfig({
    testDir: 'playground/e2e',
    fullyParallel: true,
    workers: 4,
    retries: 0,
    reporter: 'list',
    use: {
        baseURL: BASE_URL,
        launchOptions: CHROMIUM_PATH ? { executablePath: CHROMIUM_PATH } : {},
    },
    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
    ],
    webServer: {
        command: process.env.CI ? 'pnpm playground:preview' : 'pnpm playground',
        url: BASE_URL,
        reuseExistingServer: false,
        timeout: 120_000,
    },
})
