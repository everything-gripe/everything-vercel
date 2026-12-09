import handler from "../_util.js";
import {apiActions} from "../../lib/api-actions/index.js";

export default handler(async function (request, _response, service) {
    const action = request.query.action
    const fn = apiActions[action]
    if (!fn) {
        throw new Error(`unknown api action: ${action}`)
    }
    return await fn(request, _response, service)
})