import handler from "../_util.js";

const allowed = new Set(['inbox', 'unread', 'sent'])

export default handler(async function (request, _response, service) {
    const where = request.query.where
    if (!allowed.has(where)) {
        throw new Error('unknown message folder')
    }

    const limit = Number(request.query.limit ?? 25)
    const page = request.query.after || request.query.page

    return await service.getInbox({ where, limit, page })
})