// The daisyUI themes enabled in src/client/styles/app.css. Keep the two lists in sync.
export const themes = ['light', 'dark', 'corporate', 'cupcake', 'synthwave'] as const

export type Theme = (typeof themes)[number]
