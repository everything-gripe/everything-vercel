import handler from "../util";
import {readFormBody, resolveSubreddit} from "../helpers";

export default handler(async function (request, _response, service) {
    const form = readFormBody(request)
    const group = resolveSubreddit(form.sr, request)
    const title = form.title
    const text = form.text || form.selftext
    const url = form.url
    const kind = form.kind

    if (!group || !title) throw new Error('sr and title are required')

    if (kind === 'link' || (!text && url)) {
        return await service.submitPost({ group, title, url })
    }

    return await service.submitPost({ group, title, text })
})