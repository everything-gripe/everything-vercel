import handler from "../util";
import {readFormBody} from "../helpers";
import {Unimplemented} from "everything-sdk";

export default handler(async function (request, _response, service) {
    if (typeof service.markRead !== 'function') {
        return new Unimplemented()
    }

    const form = readFormBody(request)
    const raw = form.id || form.name
    if (!raw) throw new Error('id is required')

    const ids = raw.split(',').map(s => s.trim()).filter(Boolean)
    return await service.markRead({ ids })
})