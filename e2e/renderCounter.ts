import type { Page } from '@playwright/test'

// Counts how often components render, by display name, through a minimal React DevTools hook. React calls the hook's
// onCommitFiberRoot after every commit, in development and production builds. A fiber rendered in a commit when it is
// new or its props object changed: a memo bailout keeps the previous props object. A subtree whose child pointer did
// not change was not cloned in that commit, so it is skipped (the approach React DevTools uses). See docs/e2e.md.

type Fiber = {
    elementType?: { displayName?: string } | null
    memoizedProps: unknown
    alternate: Fiber | null
    child: Fiber | null
    sibling: Fiber | null
}

declare global {
    interface Window {
        __renderCounts?: Record<string, number>
    }
}

function installHook(): void {
    const counts: Record<string, number> = {}
    window.__renderCounts = counts

    function visit(fiber: Fiber): void {
        const name = fiber.elementType?.displayName
        if (name && (fiber.alternate === null || fiber.memoizedProps !== fiber.alternate.memoizedProps)) {
            counts[name] = (counts[name] ?? 0) + 1
        }
        if (fiber.alternate !== null && fiber.child === fiber.alternate.child) return
        for (let child = fiber.child; child; child = child.sibling) visit(child)
    }

    Object.defineProperty(window, '__REACT_DEVTOOLS_GLOBAL_HOOK__', {
        configurable: true,
        value: {
            supportsFiber: true,
            renderers: new Map(),
            inject: () => 1,
            checkDCE: () => {},
            onScheduleFiberRoot: () => {},
            onCommitFiberRoot: (_id: number, root: { current: Fiber }) => visit(root.current),
            onCommitFiberUnmount: () => {},
            onPostCommitFiberRoot: () => {},
        },
    })
}

// Installs the counter for the next navigation; call it before page.goto or page.reload.
export async function installRenderCounter(page: Page): Promise<void> {
    await page.addInitScript(installHook)
}

export async function resetRenderCount(page: Page): Promise<void> {
    await page.evaluate(() => {
        const counts = window.__renderCounts ?? {}
        for (const name of Object.keys(counts)) counts[name] = 0
    })
}

export async function renderCount(page: Page, displayName: string): Promise<number> {
    return page.evaluate((name) => window.__renderCounts?.[name] ?? 0, displayName)
}
