import handler from "../util";
import {readFormBody} from "../helpers";

export default handler(async function (request, _response, service) {
    const form = readFormBody(request)
    const parentId = form.thing_id || form.parent
    const text = form.text
    if (!parentId || !text) throw new Error('thing_id and text are required')
    return await service.submitComment({ parentId, text })
})