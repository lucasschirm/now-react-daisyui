// Reads the instance's db_image table (every user can read it) through the Table API: the consumer side of the lazy
// Typeahead contract on the Typeahead page. The Typeahead itself never calls it. See docs/typeahead.md.

export type DbImage = { sysId: string; name: string }

export type DbImagePage = { items: DbImage[]; page: number; totalPages: number }

declare global {
    interface Window {
        // The session token ServiceNow puts on every page; the Table API needs it in X-UserToken.
        g_ck?: string
    }
}

type TableRow = { sys_id: string; name: string }

// One page of images whose name contains search, ordered by name, then sys_id. "^" separates encoded-query terms, so it is dropped
// from the search instead of letting the text add query conditions.
export async function searchImages({
    search,
    page,
    pageSize,
    signal,
}: {
    search: string
    page: number
    pageSize: number
    signal: AbortSignal
}): Promise<DbImagePage> {
    const filter = search.trim().replaceAll('^', '')
    const params = new URLSearchParams({
        // Names repeat in db_image; sys_id breaks ties, so offset pages never overlap or skip a row.
        sysparm_query: filter ? `nameLIKE${filter}^ORDERBYname^ORDERBYsys_id` : 'ORDERBYname^ORDERBYsys_id',
        sysparm_fields: 'sys_id,name',
        sysparm_limit: String(pageSize),
        sysparm_offset: String((page - 1) * pageSize),
    })
    // The dev server's proxy authenticates on its own and has no g_ck.
    const headers: Record<string, string> = window.g_ck ? { Accept: 'application/json', 'X-UserToken': window.g_ck } : { Accept: 'application/json' }
    const response = await fetch(`/api/now/table/db_image?${params.toString()}`, { headers, signal })
    if (!response.ok) throw new Error(`db_image request failed: ${response.status}`)
    const body = (await response.json()) as { result?: TableRow[] }
    const total = Number(response.headers.get('X-Total-Count') ?? 0)
    return {
        items: (body.result ?? []).map((row) => ({ sysId: row.sys_id, name: row.name })),
        page,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
    }
}
