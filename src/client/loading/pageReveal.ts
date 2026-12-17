// The loading overlay in index.html covers the page until the Tailwind stylesheet is applied and React has rendered,
// then fades out. See docs/page-loading.md.

// rel="stylesheet" matters: the build also puts a rel="preload" link with the same href in <head> (preloadAssetsPlugin in
// now.preload.mjs). A preload link never gets a .sheet, so matching it would hold the overlay until the time limit.
const TAILWIND_STYLESHEET = 'link[rel="stylesheet"][href*="generated/tailwind.css"]'
const LOADING_CLASS = 'app-loading'
const LOADER_ID = 'app-loader'
const LOADER_DONE_CLASS = 'app-loader--done'
// The overlay's fade lasts 250 ms (index.html). The timer removes it when transitionend does not fire (reduced motion).
const LOADER_REMOVE_AFTER_MS = 400

// Gives up waiting after this long, so a stylesheet or render that never finishes does not leave the page covered.
export const REVEAL_TIME_LIMIT_MS = 10_000

// Resolves once the HTML has been parsed. The entry script is async, so it can run before <div id="root"> exists.
// readyState turns 'interactive' before deferred scripts run, so this does not wait for the platform's module scripts.
export function whenDocumentParsed(): Promise<void> {
    if (document.readyState !== 'loading') return Promise.resolve()
    return new Promise((resolve) => {
        document.addEventListener('readystatechange', () => resolve(), { once: true })
    })
}

// Resolves when the Tailwind stylesheet has loaded, or failed, or after timeLimitMs.
export function whenStylesApplied(timeLimitMs: number): Promise<void> {
    const link = document.querySelector<HTMLLinkElement>(TAILWIND_STYLESHEET)
    if (link === null) {
        console.warn('The Tailwind stylesheet link was not found, so the page is shown without waiting for it.')
        return Promise.resolve()
    }
    if (link.sheet !== null) return Promise.resolve()
    return new Promise((resolve) => {
        const timer = window.setTimeout(() => {
            console.warn(`The Tailwind stylesheet did not load within ${timeLimitMs} ms, so the page is shown anyway.`)
            finish()
        }, timeLimitMs)
        function onError() {
            console.warn('The Tailwind stylesheet failed to load, so the page is shown without it.')
            finish()
        }
        function finish() {
            window.clearTimeout(timer)
            link?.removeEventListener('load', finish)
            link?.removeEventListener('error', onError)
            resolve()
        }
        link.addEventListener('load', finish)
        link.addEventListener('error', onError)
    })
}

// Resolves with the promise, or after timeLimitMs with a warning naming what was being waited for.
export function withTimeLimit(promise: Promise<void>, timeLimitMs: number, waitingFor: string): Promise<void> {
    return new Promise((resolve) => {
        const timer = window.setTimeout(() => {
            console.warn(`${waitingFor} did not finish within ${timeLimitMs} ms, so the page is shown anyway.`)
            resolve()
        }, timeLimitMs)
        void promise.then(() => {
            window.clearTimeout(timer)
            resolve()
        })
    })
}

// Turns CSS transitions back on, makes the page usable (#root is inert while covered) and fades the overlay out.
// html.app-loading switches transitions off, so elements take their styled values at once instead of animating from
// the unstyled ones. Reading layout first makes the browser compute those styles while transitions are still off;
// removing the class afterwards changes no value, so nothing animates.
export function revealPage(): void {
    const root = document.documentElement
    root.getBoundingClientRect()
    root.classList.remove(LOADING_CLASS)
    document.getElementById('root')?.removeAttribute('inert')
    const loader = document.getElementById(LOADER_ID)
    if (loader === null) return
    window.requestAnimationFrame(() => {
        loader.classList.add(LOADER_DONE_CLASS)
        const remove = () => loader.remove()
        loader.addEventListener('transitionend', remove, { once: true })
        window.setTimeout(remove, LOADER_REMOVE_AFTER_MS)
    })
}
