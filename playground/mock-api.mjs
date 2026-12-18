/**
 * A local stand-in for the instance APIs that the copied demo code calls. The playground has no ServiceNow instance,
 * but the copied components call the Table API verbatim (the Typeahead's imageTable.ts reads db_image), so the dev and
 * preview servers answer those calls here. Any new instance API that a copied component calls needs a handler in this
 * file; the copied fetch code itself is never changed. See docs/playground.md.
 *
 * Only GET /api/now/table/db_image is handled. It understands the two sysparm_query shapes imageTable.ts sends. Any other
 * query is answered with every row, sorted, because the encoded-query language is not implemented.
 */

const DB_IMAGE_PATH = '/api/now/table/db_image'
const DEFAULT_LIMIT = 10000
// Long enough that the demos' loading states are visible, as on an instance.
const RESPONSE_DELAY_MS = 150

const PREFIXES = ['chart', 'icon', 'logo', 'background', 'banner', 'calendar', 'document', 'folder', 'avatar', 'alert', 'print', 'search', 'user', 'badge', 'header', 'map']
const SUFFIXES = ['sand', 'dark', 'light', '01', '02', '03', 'bar', 'pie']
const EXTENSIONS = ['png', 'svg', 'jpg']

// The first 100 names are distinct. The last 20 rows repeat the names of the first 20, as db_image does, so a sort by
// name alone ties and sys_id keeps the order stable.
function imageName(index) {
    const prefix = PREFIXES[index % PREFIXES.length]
    const suffix = SUFFIXES[Math.floor(index / PREFIXES.length) % SUFFIXES.length]
    return `${prefix}-${suffix}.${EXTENSIONS[index % EXTENSIONS.length]}`
}

// 32 lowercase hex characters, the length of a sys_id, derived from the row index alone.
function sysIdFor(index) {
    let id = ''
    for (let part = 0; part < 4; part++) {
        id += (Math.imul(index * 4 + part + 1, 0x9e3779b1) >>> 0).toString(16).padStart(8, '0')
    }
    return id
}

function compareRows(left, right) {
    if (left.name !== right.name) return left.name < right.name ? -1 : 1
    if (left.sys_id !== right.sys_id) return left.sys_id < right.sys_id ? -1 : 1
    return 0
}

export const IMAGE_ROWS = [...Array(120).keys()]
    .map((index) => ({ sys_id: sysIdFor(index), name: imageName(index < 100 ? index : index - 100) }))
    .sort(compareRows)

// The name text of a sysparm_query in the shape "nameLIKE<text>^ORDERBYname^ORDERBYsys_id". Any other query has no
// name text, so it matches every row.
function nameFilter(query) {
    const match = /^nameLIKE(.*)\^ORDERBYname\^ORDERBYsys_id$/.exec(query)
    return match ? match[1] : ''
}

// The rows whose name contains the filter (case-insensitive), in name then sys_id order, cut to one page. total counts
// every match before the cut, as X-Total-Count does.
export function queryImages({ query = '', limit = DEFAULT_LIMIT, offset = 0 } = {}) {
    const filter = nameFilter(query).toLowerCase()
    const matches = IMAGE_ROWS.filter((row) => row.name.toLowerCase().includes(filter))
    const rows = matches.slice(offset, offset + limit).map((row) => ({ sys_id: row.sys_id, name: row.name }))
    return { rows, total: matches.length }
}

// A missing or malformed paging parameter takes its default, as the Table API does for a bad value.
function numberParam(value, fallback) {
    const number = Number(value)
    return value !== null && Number.isInteger(number) && number >= 0 ? number : fallback
}

function handleDbImageRequest(request, response, next) {
    if (request.method !== 'GET') return next()
    const url = new URL(request.url ?? '/', 'http://localhost')
    if (url.pathname !== DB_IMAGE_PATH) return next()
    const { rows, total } = queryImages({
        query: url.searchParams.get('sysparm_query') ?? '',
        limit: numberParam(url.searchParams.get('sysparm_limit'), DEFAULT_LIMIT),
        offset: numberParam(url.searchParams.get('sysparm_offset'), 0),
    })
    setTimeout(() => {
        response.writeHead(200, { 'Content-Type': 'application/json', 'X-Total-Count': String(total) })
        response.end(JSON.stringify({ result: rows }))
    }, RESPONSE_DELAY_MS)
}

export function mockApiPlugin() {
    return {
        name: 'playground-mock-api',
        configureServer(server) {
            server.middlewares.use(handleDbImageRequest)
        },
        configurePreviewServer(server) {
            server.middlewares.use(handleDbImageRequest)
        },
    }
}
