import '@servicenow/sdk/global'
import { RestApi } from '@servicenow/sdk/core'

// The signed-in user's showcase theme, kept as the user preference x_2350307_twdaisy.theme.
// GET /api/x_2350307_twdaisy/theme returns { theme }; PUT with { theme } saves it, and an empty theme clears it, so the
// page follows the browser's light/dark setting again. index.html renders the same preference into <html data-theme>.
// The theme list must match src/client/themes.ts and index.html; scripts/check-source.mjs fails `pnpm test` when it does not.
// See docs/page-loading.md.
RestApi({
    $id: Now.ID['theme-api'],
    name: 'Showcase theme preference',
    serviceId: 'theme',
    shortDescription: "Reads and saves the signed-in user's showcase theme.",
    consumes: 'application/json',
    produces: 'application/json',
    routes: [
        {
            $id: Now.ID['theme-api-get'],
            name: 'get theme',
            method: 'GET',
            path: '/',
            script: `(function process(request, response) {
    var THEMES = ['light', 'dark', 'sand', 'sand-dark'];
    var saved = String(gs.getUser().getPreference('x_2350307_twdaisy.theme'));
    response.setBody({ theme: THEMES.indexOf(saved) == -1 ? null : saved });
})(request, response);`,
        },
        {
            $id: Now.ID['theme-api-put'],
            name: 'save theme',
            method: 'PUT',
            path: '/',
            script: `(function process(request, response) {
    var THEMES = ['light', 'dark', 'sand', 'sand-dark'];
    var body;
    try {
        body = request.body.data || {};
    } catch (e) {
        response.setStatus(400);
        response.setBody({ error: 'The body must be JSON: { "theme": "<name>" }' });
        return;
    }
    var theme = body.theme === null || body.theme === undefined ? '' : String(body.theme);
    if (theme !== '' && THEMES.indexOf(theme) == -1) {
        response.setStatus(400);
        response.setBody({ error: 'Unknown theme: ' + theme });
        return;
    }
    gs.getUser().savePreference('x_2350307_twdaisy.theme', theme);
    response.setBody({ theme: theme === '' ? null : theme });
})(request, response);`,
        },
    ],
})
