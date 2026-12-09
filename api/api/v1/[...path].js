import handler from "../../_util.js";

function v1Subpath(request) {
    const raw = request.query.path
    if (raw != null && raw !== '') {
        return Array.isArray(raw) ? raw.join('/') : String(raw)
    }
    const pathname = new URL(request.url || '/', 'http://localhost').pathname
    const segments = pathname.split('/').filter(Boolean)
    const v1Index = segments.lastIndexOf('v1')
    if (v1Index === -1) return ''
    return segments.slice(v1Index + 1).join('/')
}

export default handler(async function (request, _response, service) {
    const path = v1Subpath(request)

    if (path === 'me') {
        return await service.getMe()
    }

    throw new Error(`unknown v1 path: ${path || '(empty)'}`)
})