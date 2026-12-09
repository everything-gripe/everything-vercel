import handler from "../../_util.js";

export default handler(async function (request, _response, service) {
    const raw = request.query.path
    const path = Array.isArray(raw) ? raw.join('/') : raw

    if (path === 'me') {
        return await service.getMe()
    }

    throw new Error(`unknown v1 path: ${path}`)
})