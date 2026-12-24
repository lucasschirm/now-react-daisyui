// The local filter rule: empty text, or text that is exactly one label, lists everything with no highlight; any other
// text lists the labels that contain it (case-insensitive) and highlights it. Multiple mode passes exactLabelBrowses
// false, so a label typed in full still narrows the list to that label.
export function matchItems<T>(
    items: readonly T[],
    text: string,
    getLabel: (item: T) => string,
    exactLabelBrowses = true
): { shown: readonly T[]; highlight: string } {
    const filter = text.trim().toLowerCase()
    const exactLabel = items.some((item) => getLabel(item).toLowerCase() === filter)
    if (filter === '' || (exactLabelBrowses && exactLabel)) return { shown: items, highlight: '' }
    return { shown: items.filter((item) => getLabel(item).toLowerCase().includes(filter)), highlight: filter }
}

// Splits a label around the first case-insensitive occurrence of highlight. No highlight, or no match, puts the whole
// label in before.
export function splitMatch(label: string, highlight: string): { before: string; match: string; after: string } {
    const at = highlight ? label.toLowerCase().indexOf(highlight) : -1
    if (at < 0) return { before: label, match: '', after: '' }
    return { before: label.slice(0, at), match: label.slice(at, at + highlight.length), after: label.slice(at + highlight.length) }
}
