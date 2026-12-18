// The Typeahead's imageTable.ts reads window.g_ck, which the showcase declares in src/client/types/glide.d.ts.
// The playground's tsconfig does not include that folder, so it declares the same optional field here.
export {}

declare global {
    interface Window {
        g_ck?: string
    }
}
