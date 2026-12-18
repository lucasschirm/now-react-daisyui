/**
 * playground-inventory - compares the components and sections of the showcase with the playground's (no I/O).
 *
 * An inventory is a list of components: { slug, name, category, variations: [{ name, extra? }] }. The showcase side
 * lists the DemoSection titles of each page; the playground side lists the variations of each registry entry.
 * check-playground.mjs builds both sides and calls compareInventories.
 */

// Returns one message per problem, or [] when the playground matches the showcase.
export function compareInventories(showcase, playground) {
    const problems = []
    const playgroundBySlug = new Map(playground.map((component) => [component.slug, component]))
    const showcaseSlugs = new Set(showcase.map((component) => component.slug))

    for (const page of showcase) {
        const copy = playgroundBySlug.get(page.slug)
        if (!copy) {
            problems.push(`component "${page.slug}": in the showcase ("${page.name}") but missing from the playground`)
            continue
        }
        if (copy.name !== page.name) {
            problems.push(`component "${page.slug}": name is "${copy.name}" in the playground but "${page.name}" in the showcase`)
        }
        if (copy.category !== page.category) {
            problems.push(`component "${page.slug}": category is "${copy.category}" in the playground but "${page.category}" in the showcase`)
        }
        problems.push(...compareVariations(page, copy))
    }

    for (const copy of playground) {
        if (!showcaseSlugs.has(copy.slug)) {
            problems.push(`component "${copy.slug}": in the playground but has no showcase page`)
        }
    }

    return problems
}

function compareVariations(page, copy) {
    const problems = []
    const showcaseNames = new Set(page.variations.map((variation) => variation.name))
    const playgroundNames = new Set(copy.variations.map((variation) => variation.name))

    for (const variation of page.variations) {
        if (!playgroundNames.has(variation.name)) {
            problems.push(`component "${page.slug}": showcase section "${variation.name}" has no playground variation`)
        }
    }

    for (const variation of copy.variations) {
        if (!variation.extra && !showcaseNames.has(variation.name)) {
            problems.push(
                `component "${page.slug}": variation "${variation.name}" is not a showcase section and is not marked extra: true (renamed or removed in the showcase?)`,
            )
        }
    }

    return problems
}
