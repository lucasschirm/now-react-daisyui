// The look of one rail row: a 40px pill with the Employee Slate hover, active and focus styles, and the label's
// width and opacity transition. The page links (Sidebar.tsx) and the theme controls (ThemeControls.tsx) share it, so
// every row lines up in both rail states.

export const ITEM_BASE =
    'relative flex h-10 items-center rounded-[9999px] text-left text-secondary-content no-underline transition-[background-color,padding,gap] duration-[200ms,250ms,250ms] motion-reduce:transition-none hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

export function classes(...parts: Array<string | false | null | undefined>): string {
    return parts.filter(Boolean).join(' ')
}

export function itemClass(active: boolean, expanded: boolean): string {
    return classes(ITEM_BASE, active && 'bg-secondary', expanded ? 'w-full px-2.5 gap-2' : 'w-10 p-2.5 justify-center')
}

// The label stays in the DOM in both states, so its width and opacity can transition.
export function itemLabelClass(expanded: boolean): string {
    return classes(
        'flex-1 overflow-hidden text-sm leading-5 whitespace-nowrap transition-[opacity,max-width,margin] duration-250 ease-in-out motion-reduce:transition-none',
        expanded ? 'max-w-full' : 'max-w-0 opacity-0'
    )
}
