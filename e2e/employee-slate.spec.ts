import { expect, test, type Page } from '@playwright/test'
import { baseUrl, collectErrors, pageUrl } from './helpers'

// The Employee Slate experience: routing, the sidebar rail (52px, expands to 288px), the tablet overlay and the phone
// menu. Values come from the capture (see "Source" and "Shell and sidebar" in docs/employee-slate-experience.md).

const NAV = 'nav[aria-label="Sidebar Navigation"]'
const TOGGLE = 'button[aria-label="Expand sidebar navigation"]'
const COLLAPSE = 'button[aria-label="Collapse sidebar navigation"]'
const HOME_TEXT = 'Each page shows one daisyUI component'
const SITE_TITLE = 'Tailwind CSS + daisyUI showcase'

const GREETING_TEXT = "Let's get it done!"

const SECTIONS: Array<{ id: string; label: string; h1: string }> = [
    { id: 'home', label: 'Home', h1: GREETING_TEXT },
    { id: 'canvas', label: 'Canvas', h1: 'Canvas' },
    { id: 'inbox', label: 'Tasks and requests', h1: 'Tasks and requests' },
    { id: 'orgchart', label: 'Org chart', h1: 'Org chart' },
]

function slateUrl(section?: string): string {
    const url = new URL(baseUrl())
    url.searchParams.set('experience', 'employee-slate')
    if (section !== undefined) url.searchParams.set('section', section)
    return url.toString()
}

// Opens the experience and waits for the stylesheet to apply before a test interacts. On the instance the generated CSS
// is served from /uxta/ and can land after React's first render, so an early click can focus a control without firing.
// The root has bg-es-surface once the CSS applies.
async function gotoSlate(page: Page, section?: string): Promise<void> {
    await page.goto(slateUrl(section))
    await expect
        .poll(() => page.locator('[data-theme^="sand"]').first().evaluate((el) => getComputedStyle(el).backgroundColor))
        .not.toBe('rgba(0, 0, 0, 0)')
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
        await gotoSlate(page)
        const canvas = page.locator('[role=tab][aria-label="Canvas"]')
        await canvas.click()
        await expect(page).toHaveURL(/section=canvas/)
        expect(page.url()).not.toContain('#')
        await expect(canvas).toHaveAttribute('aria-selected', 'true')
        await expect(page.locator('main h1')).toHaveText('Canvas')
        // Canvas is a top-level section, so its Back button stays in the header but is hidden, as in the capture.
        await expect(page.locator('header button[aria-label="Back"]')).toHaveCount(1)
        await expect(page.locator('header button[aria-label="Back"]')).toBeHidden()
        await page.goBack()
        await expect(page.locator('[role=tab][aria-label="Home"]')).toHaveAttribute('aria-selected', 'true')
        await expect(page.locator('main h1')).toContainText(GREETING_TEXT)
    })

    test('unknown params fall back', async ({ page }) => {
        await page.goto(`${baseUrl()}?experience=nope`)
        await expect(page.locator('main')).toContainText(HOME_TEXT)
        await gotoSlate(page, 'nope')
        await expect(page.locator('main h1')).toContainText(GREETING_TEXT)
    })
})

test.describe('desktop rail', () => {
    test.use({ viewport: { width: 1440, height: 900 } })

    test('rail matches the capture', async ({ page }) => {
        await gotoSlate(page)
        await expect(page.locator(NAV)).toBeVisible()
        expect(await navWidth(page)).toBe(52)
        const home = page.getByRole('tab', { name: 'Home', exact: true })
        // Poll: the late /uxta/ CSS on the instance starts the rail transitions from the unstyled state.
        await expect.poll(async () => (await home.boundingBox())?.x).toBe(12)
        const box = await home.boundingBox()
        expect(box).toMatchObject({ width: 40, height: 40 })
        const root = page.locator('[data-theme="sand"]')
        expect(await root.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(237, 236, 233)')
        expect(await home.evaluate((el) => getComputedStyle(el).borderRadius)).toBe('9999px')
        // The divider is w-11/12 with mx-2 (see "Sidebar" in the doc): x = 20, width about 25.7px collapsed.
        // Poll for the same reason as the Home tab above: wait for the settled divider position.
        await expect.poll(async () => (await page.locator(`${NAV} .h-px`).first().boundingBox())?.x).toBe(20)
        const divider = await page.locator(`${NAV} .h-px`).first().boundingBox()
        expect(divider?.width).toBeGreaterThanOrEqual(25)
        expect(divider?.width).toBeLessThanOrEqual(26.5)
    })

    test('expand animates to 288px and pushes content', async ({ page }) => {
        const errors = collectErrors(page)
        await gotoSlate(page)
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
        await gotoSlate(page)
        const canvas = page.locator('[role=tab][aria-label="Canvas"]')
        await canvas.hover()
        await page.waitForTimeout(300)
        expect(await canvas.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(227, 226, 223)')
    })

    test('collapses again and keeps the stored state', async ({ page }) => {
        await gotoSlate(page)
        await page.locator(TOGGLE).click()
        await expect.poll(() => navWidth(page)).toBe(288)
        await page.locator(COLLAPSE).click()
        await expect.poll(() => navWidth(page)).toBe(52)
        await expect(page.locator(TOGGLE)).toHaveAttribute('aria-expanded', 'false')
        await page.reload()
        await expect(page.locator(TOGGLE)).toHaveAttribute('aria-expanded', 'false')
    })

    test('rapid toggling settles', async ({ page }) => {
        await gotoSlate(page)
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
        await gotoSlate(page)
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
        await gotoSlate(page)
        await page.locator(TOGGLE).click()
        await expect.poll(() => navWidth(page)).toBe(288)
        expect(await page.locator('main').evaluate((el) => el.getBoundingClientRect().x)).toBe(52)
    })
})

test.describe('phone', () => {
    test.use({ viewport: { width: 390, height: 844 } })

    test('phone menu', async ({ page }) => {
        await gotoSlate(page)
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
        await gotoSlate(page)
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
            await gotoSlate(page, section.id)
            await expect(page.locator('main h1')).toContainText(section.h1)
            expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
            expect(errors).toEqual([])
        })
    }
}

// Trays and the user menu. Values come from the capture (see "Trays" and "User menu and dark mode" in docs/employee-slate-experience.md).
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
        await gotoSlate(page)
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
        await gotoSlate(page)
        await page.locator(BELL_TAB).click()
        await page.locator(BELL_TAB).click()
        await page.waitForTimeout(400)
        await expect(page.getByRole('dialog', { name: 'Notifications' })).toHaveCount(0)
        await expect(page.locator(BELL_TAB)).toHaveAttribute('aria-expanded', 'false')
    })

    test('a tray reopened during its fade stays open', async ({ page }) => {
        await gotoSlate(page)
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
        await gotoSlate(page)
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
        await gotoSlate(page)
        await expect(page.locator(`${CHAT_TAB} .bg-error`)).toHaveCount(1)
        await page.locator(TOGGLE).click()
        await expect.poll(() => navWidth(page)).toBe(288)
        await page.locator(CHAT_TAB).click()
        const box = await page.getByRole('dialog', { name: 'Chat history' }).boundingBox()
        expect(box?.x).toBe(288)
        await expect(page.locator(`${CHAT_TAB} .bg-error`)).toHaveCount(0)
    })

    test('mark all as read clears the bell dot', async ({ page }) => {
        await gotoSlate(page)
        await page.locator(BELL_TAB).click()
        const dialog = page.getByRole('dialog', { name: 'Notifications' })
        await expect(dialog.locator('.status-primary')).toHaveCount(3)
        await page.getByRole('button', { name: 'More options' }).click()
        await page.getByRole('button', { name: 'Mark all as read' }).click()
        await expect(dialog.locator('.status-primary')).toHaveCount(0)
        await expect(page.locator(`${BELL_TAB} .bg-error`)).toHaveCount(0)
    })

    test('a pick closes the open tray', async ({ page }) => {
        await gotoSlate(page)
        await page.locator(CHAT_TAB).click()
        await expect(page.getByRole('dialog', { name: 'Chat history' })).toBeVisible()
        await page.locator('[role=tab][aria-label="Canvas"]').click()
        await expect(page.getByRole('dialog', { name: 'Chat history' })).toHaveCount(0)
    })
})

test.describe('tray on resize', () => {
    test('tray resize to phone', async ({ page }) => {
        await page.setViewportSize({ width: 1280, height: 900 })
        await gotoSlate(page)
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
        await gotoSlate(page)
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
        await gotoSlate(page)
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
        await gotoSlate(page)
        await page.locator(CHAT_TAB).click()
        await page.locator(USER_BUTTON).click()
        await expect(page.getByRole('menu')).toBeVisible()
        await page.keyboard.press('Escape')
        await expect(page.getByRole('menu')).toHaveCount(0)
        await expect(page.getByRole('dialog', { name: 'Chat history' })).toBeVisible()
    })

    test('user menu closes on an outside click', async ({ page }) => {
        await gotoSlate(page)
        await page.locator(USER_BUTTON).click()
        await expect(page.getByRole('menu')).toBeVisible()
        await page.mouse.click(700, 400)
        await expect(page.getByRole('menu')).toHaveCount(0)
    })
})

// Section pages. Values come from the capture (see "Pages" in docs/employee-slate-experience.md).
const ASK_LABEL = 'Ask or search for anything'
const STATUS = '[role=status]'

test.describe('pages', () => {
    test.use({ viewport: { width: 1440, height: 900 } })

    test('home ask bar echoes', async ({ page }) => {
        await gotoSlate(page, 'home')
        const ask = page.getByRole('textbox', { name: ASK_LABEL })
        await ask.fill('vpn')
        await ask.press('Enter')
        await expect(page.locator(STATUS)).toHaveText('You asked: vpn')

        await gotoSlate(page, 'home')
        await page.getByRole('textbox', { name: ASK_LABEL }).press('Enter')
        await expect(page.locator(STATUS)).toHaveCount(0)

        await page.getByRole('button', { name: 'Generate KB Article' }).click()
        await expect(page.locator(STATUS)).toHaveText('You asked: Generate KB Article')
    })

    test('home ask bar matches the capture', async ({ page }) => {
        await gotoSlate(page, 'home')
        const form = page.locator('form').first()
        const box = await form.evaluate((el) => {
            const style = getComputedStyle(el)
            return { radius: style.borderRadius, background: style.backgroundColor }
        })
        expect(box.radius).toBe('32px')
        expect(box.background).toBe('rgb(244, 243, 240)')
        const mic = page.getByRole('button', { name: 'Voice input' })
        await expect(mic).toHaveCSS('background-color', 'rgb(104, 227, 83)')
        expect(await mic.boundingBox()).toMatchObject({ width: 40, height: 40 })
        await expect(page.locator('main h1')).toHaveCSS('font-size', '36px')
        expect(await page.locator('main h1 svg').boundingBox()).toMatchObject({ width: 32, height: 32 })
    })

    test('canvas view more lists five', async ({ page }) => {
        await gotoSlate(page, 'canvas')
        const titles = page.locator('main p.truncate')
        await expect(titles).toHaveCount(2)
        await page.getByRole('button', { name: 'View more' }).click()
        await expect(titles).toHaveCount(5)
        await expect(page.getByRole('button', { name: 'View more' })).toHaveCount(0)
    })

    test('approvals empty state', async ({ page }) => {
        await gotoSlate(page, 'inbox')
        const approve = page.getByRole('button', { name: 'Approve' })
        await expect(approve).toHaveCount(3)
        for (const remaining of [2, 1, 0]) {
            await approve.first().click()
            await expect(approve).toHaveCount(remaining)
        }
        await expect(page.getByText("You're all caught up")).toBeVisible()
        await page.getByRole('button', { name: 'View completed items' }).click()
        await expect(page.getByText('Approved', { exact: true })).toHaveCount(3)
    })

    test('org chart search', async ({ page }) => {
        await gotoSlate(page, 'orgchart')
        const search = page.getByRole('searchbox', { name: 'Search for an employee' })
        await search.fill('zzz')
        await expect(page.getByText('No contents to show')).toBeVisible()
        await search.fill('alex')
        await expect(page.locator('main .w-56')).toHaveCount(1)
    })

    test('floating ask bar sends to home', async ({ page }) => {
        await gotoSlate(page, 'canvas')
        await page.getByRole('textbox', { name: ASK_LABEL }).fill('printer')
        await page.getByRole('textbox', { name: ASK_LABEL }).press('Enter')
        await expect(page).toHaveURL(/section=home/)
        await expect(page.locator(STATUS)).toHaveText('You asked: printer')
    })

    test('floating ask bar centres on the content column', async ({ page }) => {
        const centre = async () => {
            const box = await page.locator('form').filter({ has: page.getByRole('textbox', { name: ASK_LABEL }) }).boundingBox()
            return box ? box.x + box.width / 2 : -1
        }
        await gotoSlate(page, 'canvas')
        await expect(page.locator(NAV)).toBeVisible()
        expect(Math.abs((await centre()) - 746)).toBeLessThanOrEqual(1)
        await page.locator(TOGGLE).click()
        await expect.poll(() => navWidth(page)).toBe(288)
        expect(Math.abs((await centre()) - 864)).toBeLessThanOrEqual(1)
    })

    test('floating ask bar stays in the phone viewport', async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 })
        await gotoSlate(page, 'canvas')
        const box = await page.locator('form').filter({ has: page.getByRole('textbox', { name: ASK_LABEL }) }).boundingBox()
        expect(box).not.toBeNull()
        expect(box!.x).toBeGreaterThanOrEqual(0)
        expect(box!.x + box!.width).toBeLessThanOrEqual(390)
        expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
    })

    test('page fade on navigation', async ({ page }) => {
        await gotoSlate(page, 'home')
        // Sampled inside one evaluate, so Node round trips do not hide the fade. The fade starts on the next animation
        // frame, so a single sample at 40ms is timing-dependent under load. The test keeps the lowest opacity seen while
        // the old content is still mounted, then reads the settled page after the 150ms fade.
        const result = await page.evaluate(
            () =>
                new Promise<{ minDuring: number; fadedText: string | null; after: { text: string | null; opacity: string } }>(
                    (resolve) => {
                        let minDuring = 1
                        let fadedText: string | null = null
                        document.querySelector<HTMLElement>('[role=tab][aria-label="Canvas"]')?.click()
                        const sampler = window.setInterval(() => {
                            const h1 = document.querySelector<HTMLElement>('main h1')
                            const wrapper = h1?.closest<HTMLElement>('.transition-opacity')
                            if (h1 && wrapper) {
                                minDuring = Math.min(minDuring, Number(getComputedStyle(wrapper).opacity))
                                fadedText = h1.textContent
                            }
                        }, 5)
                        window.setTimeout(() => {
                            window.clearInterval(sampler)
                            const h1 = document.querySelector<HTMLElement>('main h1')
                            resolve({
                                minDuring,
                                fadedText,
                                after: { text: h1?.textContent ?? null, opacity: h1 ? getComputedStyle(h1).opacity : '' },
                            })
                        }, 400)
                    },
                ),
        )
        expect(result.minDuring).toBeLessThan(1)
        expect(result.fadedText).toContain(GREETING_TEXT)
        expect(result.after.text).toBe('Canvas')
        expect(result.after.opacity).toBe('1')
    })
})
