/**
 * Reddit-shaped request helpers for write routes.
 */

/**
 * @param {import("@vercel/node").VercelRequest} request
 * @returns {Record<string, string>}
 */
export function readFormBody(request) {
    const body = request.body
    if (body == null || body === '') return {}
    if (typeof body === 'object' && !Buffer.isBuffer(body)) {
        const out = {}
        for (const [key, value] of Object.entries(body)) {
            out[key] = value == null ? '' : String(value)
        }
        return out
    }
    const text = Buffer.isBuffer(body) ? body.toString('utf8') : String(body)
    return Object.fromEntries(new URLSearchParams(text))
}

/**
 * Map Everything OAuth bearer payload or pass through a native Lemmy JWT.
 * @param {import("@vercel/node").VercelRequest} request
 * @returns {Record<string, string>}
 */
export function lemmyAuthHeaders(request) {
    const raw =
        request.headers.authorization ||
        request.headers.Authorization ||
        ''
    if (!raw) return {}

    const space = raw.indexOf(' ')
    if (space === -1) return { Authorization: raw }

    const authType = raw.slice(0, space)
    const token = raw.slice(space + 1)

    try {
        const parsed = JSON.parse(decodeURIComponent(token))
        if (parsed.ignore) return {}
        if (parsed.accessToken) {
            return { Authorization: `Bearer ${parsed.accessToken}` }
        }
    } catch {
        // not Everything-wrapped JSON
    }

    return { Authorization: `${authType} ${token}` }
}

/**
 * @param {string | undefined} sr
 * @param {import("@vercel/node").VercelRequest} request
 */
export function resolveSubreddit(sr, request) {
    const name = sr || request.query.sr || request.query.subreddit
    if (!name) return name
    if (name.includes(':') || name.includes('@')) return name
    const group = request.query.group
    if (typeof group === 'string' && group.length) return `${group}:${name}`
    return name
}

/**
 * @param {string | undefined} value
 * @returns {import("everything-sdk").VoteDirection | undefined}
 */
export function parseVoteDirection(value) {
    if (value === undefined || value === '') return undefined
    const n = Number(value)
    if (n === 1 || n === 0 || n === -1) return n
    return undefined
}