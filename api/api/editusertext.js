import handler from "../util";
import {readFormBody} from "../helpers";

export default handler(async function (request, _response, service) {
    const form = readFormBody(request)
    const id = form.thing_id || form.id
    const text = form.text
    if (!id || text == null) throw new Error('thing_id and text are required')
    return await service.edit({ id, text })
})