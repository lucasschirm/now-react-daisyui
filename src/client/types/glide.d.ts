// The session token that <sdk:now-ux-globals> puts on window on the instance. REST calls made with the session cookie
// must send it as X-UserToken. The dev server does not set it: its proxy signs requests with the now-sdk credential.
declare global {
    interface Window {
        g_ck?: string
    }
}

export {}
