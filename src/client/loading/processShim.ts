// The SDK starts every chunk with `window.process={versions:null}` (isomorphic-rollup react-plugins.ts, header()).
// The platform's ui-mega library reads `globalThis.process.env.NODE_ENV` whenever `process` exists, and throws a
// TypeError when env is missing. The entry script is async (index.html), so it can run before ui-mega; this adds the
// env that ui-mega expects. It runs at the start of main.tsx's body: a module graph is evaluated in one synchronous run,
// so no other script runs between the chunks' headers and this call.
// See docs/page-loading.md.
export function completeProcessShim(): void {
    const scope = globalThis as { process?: { env?: Record<string, string> } }
    if (scope.process !== undefined && scope.process.env === undefined) scope.process.env = { NODE_ENV: 'production' }
}
