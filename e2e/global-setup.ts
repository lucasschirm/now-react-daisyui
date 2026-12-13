import { mkdirSync } from 'node:fs'
import path from 'node:path'
import { chromium, type FullConfig } from '@playwright/test'
import { AUTH_FILE, CHROMIUM_PATH, isInstanceUrl } from './helpers'

// Runs once before the suite. Against a ServiceNow instance it logs in through login.do and saves the session, so the
// tests start signed in. Against the local dev server it does nothing. Credentials come from the environment only.
export default async function globalSetup(_config: FullConfig): Promise<void> {
    const base = process.env.E2E_BASE_URL
    if (!isInstanceUrl(base)) return

    const user = process.env.E2E_USER
    const password = process.env.E2E_PASSWORD
    if (!user || !password) {
        throw new Error('E2E_BASE_URL is an instance, so E2E_USER and E2E_PASSWORD must be set to log in.')
    }

    const browser = await chromium.launch({ executablePath: CHROMIUM_PATH })
    try {
        const page = await browser.newPage()
        await page.goto(`${new URL(base as string).origin}/login.do`)
        await page.fill('#user_name', user)
        await page.fill('#user_password', password)
        await Promise.all([page.waitForLoadState('networkidle'), page.click('#sysverb_login')])
        if (page.url().includes('login.do')) {
            throw new Error('Login to the instance failed. Check E2E_USER and E2E_PASSWORD.')
        }
        mkdirSync(path.dirname(AUTH_FILE), { recursive: true })
        await page.context().storageState({ path: AUTH_FILE })
    } finally {
        await browser.close()
    }
}
