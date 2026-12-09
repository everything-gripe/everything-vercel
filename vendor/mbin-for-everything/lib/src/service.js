"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.KbinService = void 0;
const everything_sdk_1 = require("everything-sdk");
const client_1 = require("./client");
const mappers_1 = require("./mappers");
const uri_1 = require("./uri");
const maxQuery = 50;
/**
 * Mbin REST adapter for Everything middleware.
 * Reads map Reddit-shaped IService methods onto `/api/entry*` and `/api/magazine*`.
 * Writes stay on BaseService (Unimplemented) for now.
 */
class MbinService extends everything_sdk_1.BaseService {
    constructor() {
        super(...arguments);
        /** Public Everything host for permalinks / self urls. */
        this.serviceDomain = process.env.MBIN_SERVICE_DOMAIN || process.env.KBIN_SERVICE_DOMAIN || 'mbin.z.gripe';
        /** Default Mbin instance hostname when group/user omit host. */
        this.defaultInstance = process.env.MBIN_DEFAULT_INSTANCE ||
            process.env.KBIN_DEFAULT_INSTANCE ||
            'kbin.earth';
    }
    init(options) {
        super.init(options);
        return this;
    }
    headers() {
        return { ...(this.options?.headers || {}) };
    }
    ctx(instance) {
        const host = (instance || this.defaultInstance).toLowerCase();
        const baseUrl = (0, client_1.resolveApiBase)(host, this.defaultInstance);
        const client = {
            baseUrl,
            headers: this.headers(),
        };
        const mapper = {
            defaultInstance: this.defaultInstance,
            serviceDomain: this.serviceDomain,
            connectionInstance: host,
        };
        return { instance: host, client, mapper };
    }
    /**
     * Mbin connection host. Federated magazine display names (`lemmy.world:tech`) are
     * NOT Mbin API hosts — those resolve on the default/configured Mbin instance.
     * Only a thing-id host (or env `MBIN_API_BASE` / default instance) selects the API.
     */
    connectionHost(thingInstance) {
        return (thingInstance || this.defaultInstance).toLowerCase();
    }
    async resolveMagazine(group, request) {
        const name = (0, uri_1.toMbinMagazineName)(group, this.defaultInstance);
        if (!name)
            return undefined;
        try {
            return await (0, client_1.mbinFetch)(`/api/magazine/name/${encodeURIComponent(name)}`, request.client);
        }
        catch {
            // Fallback: search magazines by query
            const list = await (0, client_1.mbinFetch)('/api/magazines', request.client, { q: name.split('@')[0], perPage: 10, p: 1 });
            const needle = name.toLowerCase();
            return list.items.find(m => m.name.toLowerCase() === needle ||
                m.name.toLowerCase().startsWith(needle.split('@')[0]));
        }
    }
    async resolveUser(username, request) {
        const name = (0, uri_1.toMbinUsername)(username, this.defaultInstance);
        if (!name)
            return undefined;
        try {
            return await (0, client_1.mbinFetch)(`/api/users/name/${encodeURIComponent(name)}`, request.client);
        }
        catch {
            const { entity } = (0, uri_1.splitEntity)(username);
            const list = await (0, client_1.mbinFetch)('/api/users', request.client, { q: entity, perPage: 10, p: 1 });
            const needle = name.toLowerCase().replace(/^@/, '');
            return list.items.find(u => {
                const ap = (u.apId || u.username || '').toLowerCase().replace(/^@/, '');
                return ap === needle || ap.startsWith(entity.toLowerCase());
            });
        }
    }
    async getGroup({ group }) {
        if (!group)
            return new everything_sdk_1.Unimplemented();
        const request = this.ctx(this.connectionHost());
        const magazine = await this.resolveMagazine(group, request);
        if (!magazine)
            throw new Error('couldnt_find_community');
        return (0, mappers_1.buildGroup)(magazine, request.mapper, group.includes(':') || group.includes('@') ? undefined : group);
    }
    async getPosts({ limit, page, sort, secondarySort, group, }) {
        const perPage = Math.min(Math.max(limit || 25, 1), maxQuery);
        const pageNumber = Number(page || 1);
        const { sort: mbinSort, time } = (0, mappers_1.mapSort)(sort, secondarySort);
        const request = this.ctx(this.connectionHost());
        let response;
        if (group) {
            const magazine = await this.resolveMagazine(group, request);
            if (!magazine)
                throw new Error('couldnt_find_community');
            response = await (0, client_1.mbinFetch)(`/api/magazine/${magazine.magazineId}/entries`, request.client, { sort: mbinSort, time, p: pageNumber, perPage, federation: 'all' });
        }
        else {
            response = await (0, client_1.mbinFetch)('/api/entries', request.client, { sort: mbinSort, time, p: pageNumber, perPage, federation: 'all' });
        }
        const posts = response.items.map(entry => (0, mappers_1.buildPost)(entry, request.mapper));
        const pagination = response.pagination;
        const current = pagination?.currentPage ?? pageNumber;
        const maxPage = pagination?.maxPage ?? current;
        return everything_sdk_1.Everything.list({
            after: current < maxPage && posts.length ? String(current + 1) : null,
            dist: posts.length,
            children: posts,
            before: current > 1 ? String(current - 1) : null,
        });
    }
    async getPost({ id }) {
        const parsed = (0, uri_1.parseThingId)(id);
        const request = this.ctx(this.connectionHost(parsed.instance));
        const entry = await (0, client_1.mbinFetch)(`/api/entry/${encodeURIComponent(parsed.numericId)}`, request.client);
        return (0, mappers_1.buildPost)(entry, request.mapper);
    }
    async getNestedComments({ ids, limit, depth, sort, group, }) {
        const post = await this.getPost({ id: ids.postId, group });
        if (post instanceof everything_sdk_1.Unimplemented)
            return new everything_sdk_1.Unimplemented();
        const parsed = (0, uri_1.parseThingId)(ids.postId);
        const request = this.ctx(this.connectionHost(parsed.instance));
        const perPage = Math.min(Math.max(limit || 50, 1), maxQuery);
        const commentsResponse = await (0, client_1.mbinFetch)(`/api/entry/${encodeURIComponent(parsed.numericId)}/comments`, request.client, {
            sortBy: (0, mappers_1.mapCommentSort)(sort),
            p: 1,
            perPage,
            d: depth ?? 5,
        });
        const subreddit = post.data.subreddit ||
            (group ? group : 'all');
        const postIdForTree = post.data.id || parsed.numericId;
        const nested = (0, mappers_1.nestComments)(commentsResponse.items, request.mapper, {
            postId: postIdForTree,
            subreddit,
            rootCommentId: ids.commentId,
        });
        return [
            everything_sdk_1.Everything.list({
                dist: 1,
                children: [post],
            }),
            everything_sdk_1.Everything.list({
                children: nested,
            }),
        ];
    }
    async getUser({ username }) {
        if (!username)
            return new everything_sdk_1.Unimplemented();
        // Remote AP users are resolved on the configured Mbin instance (not their home host).
        const request = this.ctx(this.connectionHost());
        const user = await this.resolveUser(username, request);
        if (!user)
            throw new Error('couldnt_find_person');
        return (0, mappers_1.buildUser)(user, request.mapper);
    }
    async getUserDetails({ limit, page, sort, userDetail, username, }) {
        if (!username)
            return new everything_sdk_1.Unimplemented();
        const request = this.ctx(this.connectionHost());
        const user = await this.resolveUser(username, request);
        if (!user)
            throw new Error('couldnt_find_person');
        const perPage = Math.min(limit || 25, maxQuery);
        const pageNumber = Number(page || 1);
        const userId = user.userId;
        switch (userDetail) {
            case everything_sdk_1.UserDetail.Comments: {
                const response = await (0, client_1.mbinFetch)(`/api/users/${userId}/comments`, request.client, { p: pageNumber, perPage });
                const children = response.items.map(comment => (0, mappers_1.buildComment)(comment, request.mapper, {
                    postId: String(comment.entryId),
                    subreddit: comment.magazine
                        ? (0, uri_1.magazineDisplayName)(comment.magazine.name, this.defaultInstance)
                        : 'all',
                    depth: 0,
                }));
                return pageList(children, pageNumber, response.pagination?.maxPage);
            }
            case everything_sdk_1.UserDetail.Submitted: {
                const response = await (0, client_1.mbinFetch)(`/api/users/${userId}/entries`, request.client, { p: pageNumber, perPage });
                const children = response.items.map(entry => (0, mappers_1.buildPost)(entry, request.mapper));
                return pageList(children, pageNumber, response.pagination?.maxPage);
            }
            case everything_sdk_1.UserDetail.Overview: {
                const response = await (0, client_1.mbinFetch)(`/api/users/${userId}/content`, request.client, { p: pageNumber, perPage });
                const children = [];
                for (const item of response.items) {
                    if (item.entry) {
                        children.push((0, mappers_1.buildPost)(item.entry, request.mapper));
                    }
                    else if (item.entryComment) {
                        const comment = item.entryComment;
                        children.push((0, mappers_1.buildComment)(comment, request.mapper, {
                            postId: String(comment.entryId),
                            subreddit: comment.magazine
                                ? (0, uri_1.magazineDisplayName)(comment.magazine.name, this.defaultInstance)
                                : 'all',
                            depth: 0,
                        }));
                    }
                }
                const primary = (sort || 'new').toLowerCase();
                if (primary === 'old') {
                    children.sort((a, b) => a.data.created_utc - b.data.created_utc);
                }
                else if (primary === 'top' || primary === 'hot') {
                    children.sort((a, b) => b.data.score - a.data.score);
                }
                else {
                    children.sort((a, b) => b.data.created_utc - a.data.created_utc);
                }
                return pageList(children, pageNumber, response.pagination?.maxPage);
            }
            default:
                return new everything_sdk_1.Unimplemented();
        }
    }
    async search({ group, query, limit, page, searchType, searchInGroup, }) {
        if (!query)
            return new everything_sdk_1.Unimplemented();
        const request = this.ctx(this.connectionHost());
        const perPage = Math.min(Math.max(limit || 25, 1), maxQuery);
        const pageNumber = Number(page || 1);
        const types = Array.isArray(searchType) ? searchType : [searchType];
        const results = [];
        let magazineId;
        if (searchInGroup && group) {
            const magazine = await this.resolveMagazine(group, request);
            magazineId = magazine?.magazineId;
        }
        for (const type of types) {
            if (type === everything_sdk_1.SearchType.Post) {
                const response = await (0, client_1.mbinFetch)('/api/search', request.client, { q: query, p: pageNumber, perPage, type: 'entry', magazineId });
                results.push(...response.items.map(entry => (0, mappers_1.buildPost)(entry, request.mapper)));
            }
            else if (type === everything_sdk_1.SearchType.Group) {
                const response = await (0, client_1.mbinFetch)('/api/magazines', request.client, { q: query, p: pageNumber, perPage });
                results.push(...response.items.map(m => (0, mappers_1.buildGroup)(m, request.mapper)));
            }
            else if (type === everything_sdk_1.SearchType.User) {
                const response = await (0, client_1.mbinFetch)('/api/users', request.client, { q: query, p: pageNumber, perPage });
                results.push(...response.items.map(u => (0, mappers_1.buildUser)(u, request.mapper)));
            }
        }
        return everything_sdk_1.Everything.list({
            dist: results.length,
            children: results,
            after: results.length ? String(pageNumber + 1) : null,
            before: pageNumber > 1 ? String(pageNumber - 1) : null,
        });
    }
    async autocomplete({ query, limit, exact, searchType, }) {
        if (!query)
            return new everything_sdk_1.Unimplemented();
        const request = this.ctx(this.connectionHost());
        const perPage = Math.min(Math.max(limit || 10, 1), maxQuery);
        const types = Array.isArray(searchType) ? searchType : [searchType];
        const { entity } = (0, uri_1.splitEntity)(query);
        const needle = entity.toLowerCase();
        const results = [];
        for (const type of types) {
            if (type === everything_sdk_1.SearchType.Group) {
                const response = await (0, client_1.mbinFetch)('/api/magazines', request.client, { q: entity, p: 1, perPage });
                const filtered = response.items.filter(m => {
                    const name = m.name.toLowerCase();
                    const local = name.split('@')[0];
                    return exact ? local === needle || name === needle : local.startsWith(needle) || name.includes(needle);
                });
                results.push(...filtered.map(m => (0, mappers_1.buildGroup)(m, request.mapper)));
            }
            else if (type === everything_sdk_1.SearchType.User) {
                const response = await (0, client_1.mbinFetch)('/api/users', request.client, { q: entity, p: 1, perPage });
                const filtered = response.items.filter(u => {
                    const name = (u.apId || u.username || '').toLowerCase().replace(/^@/, '');
                    const local = name.split('@')[0];
                    return exact ? local === needle || name === needle : local.startsWith(needle) || name.includes(needle);
                });
                results.push(...filtered.map(u => (0, mappers_1.buildUser)(u, request.mapper)));
            }
        }
        return everything_sdk_1.Everything.list({
            dist: results.length,
            children: results,
        });
    }
}
exports.default = MbinService;
exports.KbinService = MbinService;
function pageList(children, pageNumber, maxPage) {
    const max = maxPage ?? pageNumber;
    return everything_sdk_1.Everything.list({
        after: pageNumber < max && children.length ? String(pageNumber + 1) : null,
        dist: children.length,
        children,
        before: pageNumber > 1 ? String(pageNumber - 1) : null,
    });
}
