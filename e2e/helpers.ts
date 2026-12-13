import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import type { Page } from '@playwright/test'

// Shared helpers for the browser suite. See docs/e2e.md.

export const DEFAULT_BASE_URL = 'http://localhost:3000/'

// The base URL the suite runs against: E2E_BASE_URL, or the local dev server.
export function baseUrl(): string {
    return process.env.E2E_BASE_URL || DEFAULT_BASE_URL
}

// True when E2E_BASE_URL points at a ServiceNow instance's showcase UI page, for example
// https://<instance>.service-now.com/x_2350307_twdaisy_showcase.do. Instance-only tests and the login step key off this.
export function isInstanceUrl(url: string | undefined = process.env.E2E_BASE_URL): boolean {
    return !!url && /^https:\/\/[^/]+service-now\.com\/.*showcase\.do/.test(url)
}

export const AUTH_FILE = path.resolve(__dirname, '.auth', 'state.json')

// Set E2E_CHROMIUM_PATH to use an already-installed Chromium instead of Playwright's download.
export const CHROMIUM_PATH = process.env.E2E_CHROMIUM_PATH || undefined

// The page URL for a component. The base may already end in showcase.do or in /, so the query is set through URL
// rather than by concatenating strings.
export function pageUrl(slug?: string): string {
    const url = new URL(baseUrl())
    if (slug !== undefined) url.searchParams.set('component', slug)
    return url.toString()
}

// Every registered slug, read from the category files. The commented template line in each file is skipped.
export function componentSlugs(): string[] {
    const dir = path.resolve(__dirname, '..', 'src', 'client', 'categories')
    const slugs: string[] = []
    for (const file of readdirSync(dir).filter((name) => name.endsWith('.ts')).sort()) {
        const lines = readFileSync(path.join(dir, file), 'utf8').split('\n')
        for (const line of lines) {
            if (line.trimStart().startsWith('//')) continue
            for (const match of line.matchAll(/slug: '([a-z0-9-]+)'/g)) slugs.push(match[1])
        }
    }
    if (slugs.length === 0) throw new Error(`No component slugs found in ${dir}`)
    return slugs
}

// Collects page errors, console errors and HTTP errors. Favicon 404s are ignored, and so are the generic
// "Failed to load resource" console lines, because the failed request is already reported as an HTTP error.
export function collectErrors(page: Page): string[] {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
    page.on('console', (message) => {
        if (message.type() !== 'error') return
        if (/Failed to load resource/.test(message.text())) return
        errors.push(`console: ${message.text()}`)
    })
    page.on('response', (response) => {
        if (response.status() < 400 || /favicon/.test(response.url())) return
        errors.push(`HTTP ${response.status()}: ${response.url()}`)
    })
    return errors
}
