import handler from "../../util";

export default handler(async function (_request, _response, service) {
    return await service.getMe()
})