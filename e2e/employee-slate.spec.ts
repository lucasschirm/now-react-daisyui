import { expect, test, type Page } from '@playwright/test'
import { baseUrl, collectErrors, pageUrl } from './helpers'

// The Employee Slate experience: routing, the sidebar rail (52px, expands to 288px), the tablet overlay and the phone
// menu. Values come from docs/superpowers/specs/2026-12-13-employee-slate-capture.md, sections 2, 3 and 5.

const NAV = 'nav[aria-label="Sidebar Navigation"]'
const TOGGLE = 'button[aria-label="Expand sidebar navigation"]'
const COLLAPSE = 'button[aria-label="Collapse sidebar navigation"]'
const HOME_TEXT = 'Each page shows one daisyUI component'
const SITE_TITLE = 'Tailwind CSS + daisyUI showcase'

const SECTIONS: Array<{ id: string; label: string }> = [
    { id: 'home', label: 'Home' },
    { id: 'canvas', label: 'Canvas' },
    { id: 'inbox', label: 'Tasks and requests' },
    { id: 'orgchart', label: 'Org chart' },
]

function slateUrl(section?: string): string {
    const url = new URL(baseUrl())
    url.searchParams.set('experience', 'employee-slate')
    if (section !== undefined) url.searchParams.set('section', section)
    return url.toString()
}

// The nav width, sampled inside the page so the number is read at the same moment as the rest of the page.
async function navWidth(page: Page): Promise<number> {
    return page.locator(NAV).evaluate((el) => el.getBoundingClientRect().width)
}

test.describe('routing', () => {
    test('opens from the home page without the showcase shell', async ({ page }) => {
        await page.goto(pageUrl())
        await page.getByRole('link', { name: 'Employee Slate' }).click()
        await expect(page).toHaveURL(/experience=employee-slate/)
        expect(page.url()).not.toContain('#')
        await expect(page.locator('#showcase-drawer')).toHaveCount(0)
        await expect(page.locator(NAV)).toBeVisible()
        await expect(page).toHaveTitle(`Employee Slate · ${SITE_TITLE}`)
    })

    test('sections switch from the rail', async ({ page }) => {
        await page.setViewportSize({ width: 1440, height: 900 })
        await page.goto(slateUrl())
        const canvas = page.locator('[role=tab][aria-label="Canvas"]')
        await canvas.click()
        await expect(page).toHaveURL(/section=canvas/)
        expect(page.url()).not.toContain('#')
        await expect(canvas).toHaveAttribute('aria-selected', 'true')
        await expect(page.locator('main h1')).toHaveText('Canvas')
        await page.goBack()
        await expect(page.locator('main h1')).toHaveText('Home')
    })

    test('unknown params fall back', async ({ page }) => {
        await page.goto(`${baseUrl()}?experience=nope`)
        await expect(page.locator('main')).toContainText(HOME_TEXT)
        await page.goto(slateUrl('nope'))
        await expect(page.locator('main h1')).toHaveText('Home')
    })
})

test.describe('desktop rail', () => {
    test.use({ viewport: { width: 1440, height: 900 } })

    test('rail matches the capture', async ({ page }) => {
        await page.goto(slateUrl())
        await expect(page.locator(NAV)).toBeVisible()
        expect(await navWidth(page)).toBe(52)
        const home = page.getByRole('tab', { name: 'Home', exact: true })
        const box = await home.boundingBox()
        expect(box).toMatchObject({ x: 12, width: 40, height: 40 })
        const root = page.locator('[data-theme="sand"]')
        expect(await root.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(237, 236, 233)')
        expect(await home.evaluate((el) => getComputedStyle(el).borderRadius)).toBe('9999px')
        // The divider is w-11/12 with mx-2 (capture spec section 3): x = 20, width about 25.7px collapsed.
        const divider = await page.locator(`${NAV} .h-px`).first().boundingBox()
        expect(divider?.x).toBe(20)
        expect(divider?.width).toBeGreaterThanOrEqual(25)
        expect(divider?.width).toBeLessThanOrEqual(26.5)
    })

    test('expand animates to 288px and pushes content', async ({ page }) => {
        const errors = collectErrors(page)
        await page.goto(slateUrl())
        // One evaluate: the click and both samples happen in the page, so Node-to-browser latency cannot skew the timing.
        const samples = await page.evaluate(
            () =>
                new Promise<{ at100: number; at400: number }>((resolve) => {
                    const nav = document.querySelector('nav[aria-label="Sidebar Navigation"]') as HTMLElement
                    const toggle = document.querySelector('button[aria-label="Expand sidebar navigation"]') as HTMLElement
                    toggle.click()
                    const result = { at100: 0, at400: 0 }
                    setTimeout(() => {
                        result.at100 = nav.getBoundingClientRect().width
                    }, 100)
                    setTimeout(() => {
                        result.at400 = nav.getBoundingClientRect().width
                        resolve(result)
                    }, 400)
                })
        )
        expect(samples.at100).toBeGreaterThan(52)
        expect(samples.at100).toBeLessThan(288)
        expect(samples.at400).toBe(288)
        await expect(page.locator(COLLAPSE)).toHaveAttribute('aria-expanded', 'true')
        await expect(page.locator('main')).toBeVisible()
        expect(await page.locator('main').evaluate((el) => el.getBoundingClientRect().x)).toBe(288)
        await expect(page.locator('[role=tab][aria-label="Canvas"] span.flex-1')).toBeVisible()
        await expect(page.locator('[role=tab][aria-label="Canvas"] span.flex-1')).toHaveText('Canvas')

        await page.reload()
        await expect(page.locator(COLLAPSE)).toHaveAttribute('aria-expanded', 'true')
        await expect.poll(() => navWidth(page)).toBe(288)
        expect(errors).toEqual([])
    })

    test('hover uses the secondary colour', async ({ page }) => {
        await page.goto(slateUrl())
        const canvas = page.locator('[role=tab][aria-label="Canvas"]')
        await canvas.hover()
        await page.waitForTimeout(300)
        expect(await canvas.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(227, 226, 223)')
    })

    test('collapses again and keeps the stored state', async ({ page }) => {
        await page.goto(slateUrl())
        await page.locator(TOGGLE).click()
        await expect.poll(() => navWidth(page)).toBe(288)
        await page.locator(COLLAPSE).click()
        await expect.poll(() => navWidth(page)).toBe(52)
        await expect(page.locator(TOGGLE)).toHaveAttribute('aria-expanded', 'false')
        await page.reload()
        await expect(page.locator(TOGGLE)).toHaveAttribute('aria-expanded', 'false')
    })

    test('rapid toggling settles', async ({ page }) => {
        await page.goto(slateUrl())
        // Three clicks with no waits. An odd count ends expanded.
        await page.locator(TOGGLE).click()
        await page.locator(COLLAPSE).click()
        await page.locator(TOGGLE).click()
        await expect.poll(() => navWidth(page)).toBe(288)
        await expect(page.locator(COLLAPSE)).toHaveAttribute('aria-expanded', 'true')
    })

    test('storage blocked still works', async ({ page }) => {
        await page.addInitScript(() => {
            const blocked = () => {
                throw new Error('storage blocked')
            }
            Storage.prototype.getItem = blocked
            Storage.prototype.setItem = blocked
        })
        const errors = collectErrors(page)
        await page.goto(slateUrl())
        await page.locator(TOGGLE).click()
        await expect.poll(() => navWidth(page)).toBe(288)
        // The dev runtime logs "Failed to clear all caches" when storage is blocked. The showcase home does the same,
        // so that one message is not the experience's. Every other error still fails the test.
        expect(errors.filter((error) => !error.includes('Failed to clear all caches'))).toEqual([])
    })
})

test.describe('tablet', () => {
    test.use({ viewport: { width: 900, height: 800 } })

    test('tablet expand overlays the content', async ({ page }) => {
        await page.goto(slateUrl())
        await page.locator(TOGGLE).click()
        await expect.poll(() => navWidth(page)).toBe(288)
        expect(await page.locator('main').evaluate((el) => el.getBoundingClientRect().x)).toBe(52)
    })
})

test.describe('phone', () => {
    test.use({ viewport: { width: 390, height: 844 } })

    test('phone menu', async ({ page }) => {
        await page.goto(slateUrl())
        await expect(page.locator(NAV)).toBeHidden()
        const dialog = page.getByRole('dialog', { name: 'Navigation' })

        await page.getByRole('button', { name: 'Expand Menu' }).click()
        await expect(dialog).toBeVisible()
        const panelWidth = await dialog.evaluate((el) => (el.firstElementChild as HTMLElement).getBoundingClientRect().width)
        expect(panelWidth).toBe(312)

        await dialog.getByRole('button', { name: 'Tasks and requests' }).click()
        await expect(dialog).toHaveCount(0)
        await expect(page.locator('main h1')).toHaveText('Tasks and requests')

        await page.getByRole('button', { name: 'Expand Menu' }).click()
        await expect(dialog).toBeVisible()
        await page.keyboard.press('Escape')
        await expect(dialog).toHaveCount(0)

        await page.getByRole('button', { name: 'Expand Menu' }).click()
        await expect(dialog).toBeVisible()
        await page.mouse.click(370, 400)
        await expect(dialog).toHaveCount(0)
    })

    test('shrink after expand', async ({ page }) => {
        await page.setViewportSize({ width: 1280, height: 900 })
        await page.goto(slateUrl())
        await page.locator(TOGGLE).click()
        await expect.poll(() => navWidth(page)).toBe(288)
        await page.setViewportSize({ width: 375, height: 800 })
        await expect(page.locator(NAV)).toBeHidden()
        expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
        await expect(page.getByRole('dialog', { name: 'Navigation' })).toHaveCount(0)
    })
})

for (const width of [1440, 390]) {
    for (const section of SECTIONS) {
        test(`no errors and no overflow: ${section.label} at ${width}`, async ({ page }) => {
            await page.setViewportSize({ width, height: 900 })
            const errors = collectErrors(page)
            await page.goto(slateUrl(section.id))
            await expect(page.locator('main h1')).toHaveText(section.label)
            expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
            expect(errors).toEqual([])
        })
    }
}

// Trays and the user menu. Values come from docs/superpowers/specs/2026-12-13-employee-slate-capture.md, sections 4 and 6.
const CHAT_TAB = '[role=tab][aria-label="Chat history"]'
const BELL_TAB = '[role=tab][aria-label="Notifications"]'
const USER_BUTTON = 'div[role=button][aria-label="Alex Morgan"]'

// Copied from pickTheme in shell.spec.ts, which is not exported.
async function pickTheme(page: Page, theme: string): Promise<void> {
    await page.locator('.navbar .dropdown [role=button]').click()
    await page.locator(`.navbar input.theme-controller[value=${theme}]`).check()
    // Blur the picked radio so the menu closes, as a click outside would.
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
}

test.describe('trays', () => {
    test.use({ viewport: { width: 1440, height: 900 } })

    test('notifications tray wipes in and fades out', async ({ page }) => {
        await page.goto(slateUrl())
        // The wipe and the fade are sampled inside the page, so Node latency does not skew the timing.
        const wipe = await page.evaluate(
            () =>
                new Promise<{ at60: string; at400: string }>((resolve) => {
                    const toggle = document.querySelector('[role=tab][aria-label="Notifications"]') as HTMLElement
                    toggle.click()
                    // React commits a click's update in a microtask, so the panel is read on the next task.
                    setTimeout(() => {
                        const dialog = document.querySelector('[role=dialog][aria-label="Notifications"]') as HTMLElement
                        const wrapper = dialog.firstElementChild as HTMLElement
                        const result = { at60: '', at400: '' }
                        setTimeout(() => {
                            result.at60 = getComputedStyle(wrapper).clipPath
                        }, 60)
                        setTimeout(() => {
                            result.at400 = getComputedStyle(wrapper).clipPath
                            resolve(result)
                        }, 400)
                    }, 0)
                })
        )
        expect(wipe.at60).not.toBe('inset(0px)')
        expect(wipe.at400).toBe('inset(0px)')

        const dialog = page.getByRole('dialog', { name: 'Notifications' })
        await expect(dialog).toBeVisible()
        const box = await dialog.boundingBox()
        expect(box?.x).toBe(52)
        expect(box?.width).toBe(352)
        await expect(page.locator(BELL_TAB)).toHaveAttribute('aria-expanded', 'true')

        const fade = await page.evaluate(
            () =>
                new Promise<{ at120: number; count400: number }>((resolve) => {
                    const toggle = document.querySelector('[role=tab][aria-label="Notifications"]') as HTMLElement
                    const panel = document.querySelector('[role=dialog][aria-label="Notifications"]') as HTMLElement
                    toggle.click()
                    const result = { at120: -1, count400: -1 }
                    setTimeout(() => {
                        result.at120 = Number(getComputedStyle(panel).opacity)
                    }, 120)
                    setTimeout(() => {
                        result.count400 = document.querySelectorAll('[role=dialog][aria-label="Notifications"]').length
                        resolve(result)
                    }, 400)
                })
        )
        expect(fade.at120).toBeGreaterThan(0)
        expect(fade.at120).toBeLessThan(1)
        expect(fade.count400).toBe(0)
        await expect(page.locator(BELL_TAB)).toHaveAttribute('aria-expanded', 'false')
    })

    test('tray toggled twice quickly ends closed', async ({ page }) => {
        await page.goto(slateUrl())
        await page.locator(BELL_TAB).click()
        await page.locator(BELL_TAB).click()
        await page.waitForTimeout(400)
        await expect(page.getByRole('dialog', { name: 'Notifications' })).toHaveCount(0)
        await expect(page.locator(BELL_TAB)).toHaveAttribute('aria-expanded', 'false')
    })

    test('a tray reopened during its fade stays open', async ({ page }) => {
        await page.goto(slateUrl())
        await page.locator(BELL_TAB).click()
        await page.waitForTimeout(400)
        await page.locator(BELL_TAB).click()
        await page.waitForTimeout(100)
        await page.locator(BELL_TAB).click()
        await page.waitForTimeout(400)
        await expect(page.getByRole('dialog', { name: 'Notifications' })).toHaveCount(1)
        await expect(page.locator(BELL_TAB)).toHaveAttribute('aria-expanded', 'true')
    })

    test('the close button and Escape close the tray', async ({ page }) => {
        await page.goto(slateUrl())
        const dialog = page.getByRole('dialog', { name: 'Chat history' })
        await page.locator(CHAT_TAB).click()
        await expect(dialog).toBeVisible()
        await dialog.getByRole('button', { name: 'Close' }).click()
        await expect(dialog).toHaveCount(0)
        await page.locator(CHAT_TAB).click()
        await expect(dialog).toBeVisible()
        await page.keyboard.press('Escape')
        await expect(dialog).toHaveCount(0)
        await expect(page.locator(CHAT_TAB)).toHaveAttribute('aria-expanded', 'false')
    })

    test('tray next to the expanded sidebar', async ({ page }) => {
        await page.goto(slateUrl())
        await expect(page.locator(`${CHAT_TAB} .bg-error`)).toHaveCount(1)
        await page.locator(TOGGLE).click()
        await expect.poll(() => navWidth(page)).toBe(288)
        await page.locator(CHAT_TAB).click()
        const box = await page.getByRole('dialog', { name: 'Chat history' }).boundingBox()
        expect(box?.x).toBe(288)
        await expect(page.locator(`${CHAT_TAB} .bg-error`)).toHaveCount(0)
    })

    test('mark all as read clears the bell dot', async ({ page }) => {
        await page.goto(slateUrl())
        await page.locator(BELL_TAB).click()
        const dialog = page.getByRole('dialog', { name: 'Notifications' })
        await expect(dialog.locator('.status-primary')).toHaveCount(3)
        await page.getByRole('button', { name: 'More options' }).click()
        await page.getByRole('button', { name: 'Mark all as read' }).click()
        await expect(dialog.locator('.status-primary')).toHaveCount(0)
        await expect(page.locator(`${BELL_TAB} .bg-error`)).toHaveCount(0)
    })

    test('a pick closes the open tray', async ({ page }) => {
        await page.goto(slateUrl())
        await page.locator(CHAT_TAB).click()
        await expect(page.getByRole('dialog', { name: 'Chat history' })).toBeVisible()
        await page.locator('[role=tab][aria-label="Canvas"]').click()
        await expect(page.getByRole('dialog', { name: 'Chat history' })).toHaveCount(0)
    })
})

test.describe('tray on resize', () => {
    test('tray resize to phone', async ({ page }) => {
        await page.setViewportSize({ width: 1280, height: 900 })
        await page.goto(slateUrl())
        await page.locator(BELL_TAB).click()
        await expect(page.getByRole('dialog', { name: 'Notifications' })).toBeVisible()
        await page.setViewportSize({ width: 375, height: 800 })
        expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
        const dialog = page.getByRole('dialog', { name: 'Notifications' })
        const box = (await dialog.count()) > 0 ? await dialog.boundingBox() : null
        expect(box === null || box.width === 375).toBe(true)
    })
})

test.describe('phone tray', () => {
    test.use({ viewport: { width: 390, height: 844 } })

    test('phone chat history opens a full-width tray', async ({ page }) => {
        await page.goto(slateUrl())
        await page.getByRole('button', { name: 'Expand Menu' }).click()
        await page.getByRole('dialog', { name: 'Navigation' }).getByRole('button', { name: 'Chat history' }).click()
        await expect(page.getByRole('dialog', { name: 'Navigation' })).toHaveCount(0)
        const box = await page.getByRole('dialog', { name: 'Chat history' }).boundingBox()
        expect(box?.width).toBe(390)
    })
})

test.describe('user menu', () => {
    test.use({ viewport: { width: 1440, height: 900 } })

    test('dark theme toggle and no leakage', async ({ page }) => {
        await page.goto(pageUrl())
        await pickTheme(page, 'dark')
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
        await page.goto(slateUrl())
        await expect(page.locator('div[data-theme="sand"]')).toBeVisible()

        await page.locator(USER_BUTTON).click()
        const menu = page.getByRole('menu')
        await expect(menu).toBeVisible()
        await page.getByRole('menuitemcheckbox', { name: 'Dark theme' }).click()
        await expect(menu).toBeVisible()
        await expect(page.locator('div[data-theme="sand-dark"]')).toBeVisible()
        expect(await page.locator('div[data-theme="sand-dark"]').evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
            'rgb(13, 13, 12)'
        )
        expect(await page.evaluate(() => localStorage.getItem('slate-color-scheme'))).toBe('dark')

        await page.getByRole('menuitem', { name: 'Back to showcase' }).click()
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
        expect(await page.evaluate(() => localStorage.getItem('showcase-theme'))).toBe('dark')
    })

    test('user menu closes on Escape and leaves the tray open', async ({ page }) => {
        await page.goto(slateUrl())
        await page.locator(CHAT_TAB).click()
        await page.locator(USER_BUTTON).click()
        await expect(page.getByRole('menu')).toBeVisible()
        await page.keyboard.press('Escape')
        await expect(page.getByRole('menu')).toHaveCount(0)
        await expect(page.getByRole('dialog', { name: 'Chat history' })).toBeVisible()
    })

    test('user menu closes on an outside click', async ({ page }) => {
        await page.goto(slateUrl())
        await page.locator(USER_BUTTON).click()
        await expect(page.getByRole('menu')).toBeVisible()
        await page.mouse.click(700, 400)
        await expect(page.getByRole('menu')).toHaveCount(0)
    })
})
