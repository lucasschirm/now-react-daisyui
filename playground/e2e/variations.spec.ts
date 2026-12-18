import { readdirSync } from 'node:fs'
import path from 'node:path'
import { expect, test } from '@playwright/test'
import { collectErrors } from '../../e2e/helpers'

// Every component file in playground/components/ renders each of its variations as an addressable fixture.

const COMPONENT_SLUGS = readdirSync(path.resolve(__dirname, '..', 'components'))
    .filter((name) => name.endsWith('.tsx'))
    .map((name) => name.slice(0, -'.tsx'.length))
    .sort()

for (const slug of COMPONENT_SLUGS) {
    test(`${slug} shows every variation with content, and each variation alone`, async ({ page }) => {
        const errors = collectErrors(page)
        await page.goto(`/?component=${slug}`)
        await expect(page.locator('h1')).toBeVisible()

        const ids = await page
            .locator(`[data-playground-variation^="${slug}/"]`)
            .evaluateAll((frames) => frames.map((frame) => frame.getAttribute('data-playground-variation') ?? ''))
        expect(ids.length).toBeGreaterThan(0)

        for (const id of ids) {
            const hasContent = await page
                .locator(`[data-playground-variation="${id}"] [data-playground-variation-content]`)
                .evaluate((content) => content.children.length > 0 && (content.textContent ?? '').trim().length > 0)
            expect(hasContent, `${id} has content`).toBe(true)
        }

        for (const id of ids) {
            const variation = id.slice(slug.length + 1)
            await page.goto(`/?component=${slug}&variation=${variation}`)
            await expect(page.locator('[data-playground-variation]')).toHaveCount(1)
            await expect(page.locator(`[data-playground-variation="${id}"]`)).toBeVisible()
        }

        expect(errors).toEqual([])
    })
}
