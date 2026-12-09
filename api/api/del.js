import handler from "../util";
import {readFormBody} from "../helpers";

export default handler(async function (request, _response, service) {
    const form = readFormBody(request)
    const id = form.id || form.thing_id
    if (!id) throw new Error('id is required')
    return await service.delete({ id })
})