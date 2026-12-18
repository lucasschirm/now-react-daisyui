---
paths:
  - "src/client/**/*.{tsx,html}"
  - "playground/**/*.{ts,tsx,html}"
---

<!-- Owner of: markup semantics and accessibility. Visual styling lives in styling.md. -->

# HTML semantics and accessibility

## Elements

- Use `<button type="button">` for an action and `<a>` (through `RouteLink`) for navigation; never put `onClick` on a `div` or `span`.
- Use landmarks once per page area: `<nav aria-label="…">`, `<main>`, `<aside>`, `<header>`, `<footer>`.
- Keep headings in order without skipping a level: one `<h1>` per page, `DemoSection` titles are `<h2>`, so headings inside a section start at `<h3>`.
- Use `<ul>`/`<ol>` for lists of links or items, `<table>` with `<th scope>` for tabular data.
- Prefer native elements (`<dialog>`, `<details>`, `<input type="checkbox">`) over ARIA roles on generic elements; daisyUI styles the native ones.

## Names and labels

- Give every form control a visible `<label>` or a daisyUI `label`/`fieldset-legend` tied to it; use `aria-label` only when no visible text fits.
- Give every icon-only button or link an `aria-label`, and mark the icon `aria-hidden="true"`.
- Give every `<img>` an `alt`: describe it, or `alt=""` when it is decorative.
- Mark the current page link with `aria-current="page"`.

## Keyboard and focus

- Keep everything that works with a pointer reachable and usable with the keyboard alone: Tab, Enter/Space, Escape for popups.
- Never use a positive `tabIndex`; use `0` to add an element to the order or `-1` to focus it from code.
- Never remove the focus outline without a visible replacement (`focus-visible:` utilities).
- Return focus to the opener when a menu, dialog or popover closes with Escape.

## State and contrast

- Expose state with ARIA, not only with colour: `aria-expanded`, `aria-pressed`, `aria-checked` with `role="switch"`, `aria-invalid`.
- Put text on a daisyUI colour with its `-content` pair, and check contrast in all four themes.
- Respect reduced motion for any new animation (`motion-safe:`/`motion-reduce:`).
