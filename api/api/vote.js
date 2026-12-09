import handler from "../util";
import {readFormBody, parseVoteDirection} from "../helpers";

export default handler(async function (request, _response, service) {
    const form = readFormBody(request)
    const id = form.id
    const direction = parseVoteDirection(form.dir)
    if (!id || direction === undefined) {
        throw new Error('id and dir are required')
    }
    return await service.vote({ id, direction })
})