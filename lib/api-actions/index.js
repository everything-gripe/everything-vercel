import {SearchType, Unimplemented} from "everything-sdk";
import {readFormBody, parseVoteDirection, resolveSubreddit} from "../../api/_helpers.js";

/**
 * @typedef {(request: import("@vercel/node").VercelRequest, response: import("@vercel/node").VercelResponse, service: import("everything-sdk").IService) => Promise<unknown>} ApiAction
 */

/** @type {Record<string, ApiAction>} */
export const apiActions = {
    async vote(request, _response, service) {
        const form = readFormBody(request)
        const id = form.id
        const direction = parseVoteDirection(form.dir)
        if (!id || direction === undefined) {
            throw new Error('id and dir are required')
        }
        return await service.vote({ id, direction })
    },

    async save(request, _response, service) {
        const form = readFormBody(request)
        const id = form.id
        if (!id) throw new Error('id is required')
        return await service.save({ id, save: true })
    },

    async unsave(request, _response, service) {
        const form = readFormBody(request)
        const id = form.id
        if (!id) throw new Error('id is required')
        return await service.save({ id, save: false })
    },

    async submit(request, _response, service) {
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
    },

    async subscribe(request, _response, service) {
        const form = readFormBody(request)
        const group = resolveSubreddit(form.sr, request)
        const action = form.action === 'unsub' ? 'unsub' : 'sub'
        if (!group) throw new Error('sr is required')
        return await service.subscribe({ group, action })
    },

    async comment(request, _response, service) {
        const form = readFormBody(request)
        const parentId = form.thing_id || form.parent
        const text = form.text
        if (!parentId || !text) throw new Error('thing_id and text are required')
        return await service.submitComment({ parentId, text })
    },

    async del(request, _response, service) {
        const form = readFormBody(request)
        const id = form.id || form.thing_id
        if (!id) throw new Error('id is required')
        return await service.delete({ id })
    },

    async editusertext(request, _response, service) {
        const form = readFormBody(request)
        const id = form.thing_id || form.id
        const text = form.text
        if (!id || text == null) throw new Error('thing_id and text are required')
        return await service.edit({ id, text })
    },

    async read_message(request, _response, service) {
        if (typeof service.markRead !== 'function') {
            return new Unimplemented()
        }

        const form = readFormBody(request)
        const raw = form.id || form.name
        if (!raw) throw new Error('id is required')

        const ids = raw.split(',').map(s => s.trim()).filter(Boolean)
        return await service.markRead({ ids })
    },

    async autocomplete(request, _response, service) {
        const limit = Number(request.query.limit ?? 5)
        const query = request.query.query
        const exact = request.query.exact
        const includeOver18 = request.query.include_over_18
        const searchType = SearchType.Group
        const v2 = !!request.query.v2

        let autocompleteResponse = await service.autocomplete({
            limit,
            query,
            exact,
            includeOver18,
            searchType,
        })
        autocompleteResponse =
            v2 || autocompleteResponse instanceof Unimplemented
                ? autocompleteResponse
                : autocompleteResponse.data.toAutocompleteV1()

        return autocompleteResponse
    },
}