// Lets TypeScript accept side-effect CSS imports such as `import './generated/tailwind.css'`.
// The stylesheet is generated at build time, and the import only asks Rollup to bundle it,
// so the module needs no exported values.
declare module '*.css' {}
