import { readdirSync } from 'node:fs'
import path from 'node:path'
import { expect, test } from '@playwright/test'
import { collectErrors } from '../../e2e/helpers'

// Every component file in playground/components/ renders each of its variations as an addressable fixture.

// Component files are named by slug. A capitalised file there (DemoSection.tsx) is a helper copy.
const COMPONENT_SLUGS = readdirSync(path.resolve(__dirname, '..', 'components'))
    .filter((name) => /^[a-z0-9-]+\.tsx$/.test(name))
    .map((name) => name.slice(0, -'.tsx'.length))
    .sort()

for (const slug of COMPONENT_SLUGS) {
    test(`${slug} shows every variation with content, and each variation alone`, async ({ page }) => {
        const errors = collectErrors(page)
        await page.goto(`/?component=${slug}`)
        const heading = page.locator('[data-playground-component-heading]')
        await expect(heading).toBeVisible()
        // The sidebar's link for this component carries the component's name.
        const name = (await page.locator(`nav[aria-label="Components"] a[href="?component=${slug}"]`).textContent())?.trim()
        expect(name, `${slug} has a name in the sidebar`).toBeTruthy()
        await expect(heading).toHaveText(name ?? '')

        const ids = await page
            .locator(`[data-playground-variation^="${slug}/"]`)
            .evaluateAll((frames) => frames.map((frame) => frame.getAttribute('data-playground-variation') ?? ''))
        // The intro card comes first, as on the showcase page, and at least one demo follows it.
        expect(ids[0]).toMatch(new RegExp(`^${slug}/about-the-`))
        expect(ids.length).toBeGreaterThan(1)
        const intro = page.locator(`[data-playground-variation="${ids[0]}"]`)
        await expect(intro.locator('h2')).toHaveText(`About the ${name}`)
        await expect(intro.locator('p')).not.toBeEmpty()
        await expect(intro.locator('a[href^="https://daisyui.com/"]')).toHaveCount(1)

        for (const id of ids) {
            const hasContent = await page
                .locator(`[data-playground-variation="${id}"] [data-playground-variation-content]`)
                .evaluate((content) => content.children.length > 0)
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
