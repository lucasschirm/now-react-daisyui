// The ServiceNow Polaris host (a parent frame) provides CustomEvent.fireTop. It is not in the DOM lib types.
// Used by useRouteParam to tell Polaris the page's permalink when the app runs inside an iframe.
export type FireTop = (name: string, detail: { relativePath: string; title: string }) => void

export type CustomEventWithFireTop = typeof CustomEvent & { fireTop?: FireTop }
