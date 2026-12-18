---
paths:
  - "src/client/**/*.{ts,tsx,html,css}"
  - "playground/**/*.{ts,tsx,html}"
---

<!-- Owner of: how UI is styled (daisyUI + Tailwind). CSS-file specifics live in css.md. See docs/agent-rules.md. -->

# Styling with daisyUI and Tailwind

## Order of preference

Pick the first option that does the job. Move down the list only when the one above cannot.

1. A daisyUI component class with its parts and modifiers, e.g. `btn btn-sm`, `card card-body`, `menu`.
2. A daisyUI semantic token through a Tailwind utility: `bg-base-200`, `text-base-content/70`, `border-base-300`, `text-primary`, `rounded-box`, `rounded-field`.
3. A Tailwind utility on the default scale: `p-4`, `gap-2`, `text-sm`, `max-w-prose`.
4. A Tailwind arbitrary value such as `w-[18rem]`, only when no scale value fits. Add a `{/* why */}` comment when the value comes from a spec or capture.
5. A token or utility defined once in `src/client/styles/app.css` (`@theme`, `@utility`), then used as a class. See `css.md`.

## Never

- Never create another `.css`, `.scss` or CSS-module file; add to `app.css` (option 5) instead.
- Never write a `style={{ … }}` prop for a static value; use a class. Inline `style` is only for values computed at runtime, such as a tooltip's measured `top`/`left`.
- Never write a hex, `rgb()` or `oklch()` colour in a component; use a daisyUI colour (`text-error`, `bg-neutral`) so all four themes follow.
- Never pair `dark:` with a daisyUI colour (`dark:bg-base-300`); daisyUI colours already change with the theme.
- Never build a class name from a template string or concatenation (`` `btn-${size}` ``); Tailwind purges it. Map to full names instead: `const SIZE = { sm: 'btn-sm', lg: 'btn-lg' }`.
- Never add the `!` important suffix (`bg-red-500!`) as a first fix; use it only when daisyUI specificity blocks every other option, and say why in a comment.
- Never load Tailwind, daisyUI, fonts or icons from a CDN or a `<link>` tag; everything is bundled by `pnpm build`.
- Never add a UI or icon library; use daisyUI for components and `lucide-react` for icons.

## Themes

- Check every visual change in all four themes: `light`, `dark`, `sand`, `sand-dark`.
- Put text on a coloured background with its `-content` pair: `bg-primary text-primary-content`.
- Reach for a fixed Tailwind palette colour (`text-red-500`) only when content must keep one colour in every theme, e.g. a brand logo.

## The vendored daisyUI skill

`.claude/skills/daisyui/` is daisyUI's official skill. Read its usage, colours and component guides before you use a component. Where it disagrees with this project, this file wins:

- Ignore its install guide (CDN links, `npm i daisyui@latest`, `tailwind.config.js`). daisyUI is already installed, pinned in `package.json`, and wired in `app.css`.
- Do not use its placeholder images from `picsum.photos`; build an inline SVG data URI as `AvatarPage.tsx` and `CardPage.tsx` do, so the page makes no external image requests.
- Do not add `bg-base-100 text-base-content` to `body`; the unlayered `:root, :root > body` rule in `app.css` already sets them.
