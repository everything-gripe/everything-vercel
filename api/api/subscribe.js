import handler from "../util";
import {readFormBody, resolveSubreddit} from "../helpers";

export default handler(async function (request, _response, service) {
    const form = readFormBody(request)
    const group = resolveSubreddit(form.sr, request)
    const action = form.action === 'unsub' ? 'unsub' : 'sub'
    if (!group) throw new Error('sr is required')
    return await service.subscribe({ group, action })
})