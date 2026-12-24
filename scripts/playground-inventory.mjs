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

// The showcase's sample pages against the playground's templates. Both sides are lists of { slug, name, subtitle?, fill? },
// in display order. A missing fill means false.
export function compareTemplates(samplePages, templates) {
    const problems = []
    const templateBySlug = new Map(templates.map((template) => [template.slug, template]))
    const sampleSlugs = new Set(samplePages.map((page) => page.slug))

    for (const page of samplePages) {
        const template = templateBySlug.get(page.slug)
        if (!template) {
            problems.push(`template "${page.slug}": a sample page in the showcase ("${page.name}") but missing from playground/templates.ts`)
            continue
        }
        for (const field of ['name', 'subtitle']) {
            if (template[field] !== page[field]) {
                problems.push(`template "${page.slug}": ${field} is "${template[field]}" in the playground but "${page[field]}" in the showcase`)
            }
        }
        if (Boolean(template.fill) !== Boolean(page.fill)) {
            problems.push(
                `template "${page.slug}": fill is ${Boolean(template.fill)} in the playground but ${Boolean(page.fill)} in the showcase`,
            )
        }
    }

    for (const template of templates) {
        if (!sampleSlugs.has(template.slug)) {
            problems.push(`template "${template.slug}": in playground/templates.ts but has no sample page in the showcase`)
        }
    }

    if (templateBySlug.size !== templates.length) {
        problems.push('playground/templates.ts lists the same slug more than once')
    }

    const slugs = (entries) => entries.map((entry) => entry.slug).join(', ')
    if (problems.length === 0 && slugs(samplePages) !== slugs(templates)) {
        problems.push(`templates are in the order ${slugs(templates)} but the sample pages are in the order ${slugs(samplePages)}`)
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

// Each mirror is a verbatim copy of a showcase helper file. entries: [{ copy, source, copyText, sourceText }], where
// the texts are the file contents, or null when the file does not exist. The comparison is byte for byte.
export function compareMirrors(entries) {
    const problems = []
    for (const { copy, source, copyText, sourceText } of entries) {
        if (sourceText === null) {
            problems.push(
                `mirror source "${source}" is missing (the source of the copy "${copy}" was moved or deleted): update playground/mirrors.json and the copy`,
            )
        }
        if (copyText === null) {
            problems.push(
                `mirror copy "${copy}" is missing: copy "${source}" over it verbatim, or remove its entry from playground/mirrors.json`,
            )
        }
        if (copyText !== null && sourceText !== null && copyText !== sourceText) {
            problems.push(
                `"${copy}" differs from its source "${source}": copy the source over the copy verbatim`,
            )
        }
    }
    return problems
}

// sampleFiles: the repo-relative paths of every file under src/client/pages/samples/. Each needs a copy in the playground.
export function uncopiedSampleFiles(sampleFiles, entries) {
    const copied = new Set(entries.map((entry) => entry.source))
    return sampleFiles
        .filter((file) => !copied.has(file))
        .map((file) => `"${file}" is part of a sample page but has no copy in playground/mirrors.json: copy it verbatim and add the entry`)
}

// filesOnDisk: the repo-relative paths of every file that must be a copy: playground/components/*/**, the capitalised files at
// the top of playground/components/, and playground/pages/**.
// entries: the mirrors.json entries. A file that no entry names as its copy is a helper copy nobody keeps in sync.
export function unregisteredCopies(filesOnDisk, entries) {
    const registered = new Set(entries.map((entry) => entry.copy))
    return filesOnDisk
        .filter((file) => !registered.has(file))
        .map(
            (file) =>
                `"${file}" is in a folder of verbatim copies but has no entry in playground/mirrors.json: copy its showcase source over it verbatim and add the entry`,
        )
}
