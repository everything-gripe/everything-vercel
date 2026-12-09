"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.splitEntity = splitEntity;
exports.getMoreNestedComments = getMoreNestedComments;
const everything_sdk_1 = require("everything-sdk");
const client_1 = require("./client");
const maxQuery = 50;
const postSortTypes = [
    'Hot',
    'Top',
    'TopHour',
    'TopSixHour',
    'TopTwelveHour',
    'TopWeek',
    'TopDay',
    'TopMonth',
    'TopThreeMonths',
    'TopSixMonths',
    'TopNineMonths',
    'TopYear',
    'TopAll',
    'New',
    'Old',
    'Scaled',
    'Active',
];
const commentSortTypes = ['Hot', 'Top', 'TopAll', 'New', 'Old', 'Controversial'];
/**
 * PieFed `/api/alpha` adapter for Everything.
 *
 * Quirks vs Lemmy (handled in mappers / client):
 * - Comment text is `body` (Lemmy: `content`)
 * - Post title is `title` (Lemmy: `name`); creator id is `user_id`
 * - Person uses `user_name` / `about` / `title` (Lemmy: `name` / `bio` / `display_name`)
 * - Sticky is `sticky` / `instance_sticky` (Lemmy: featured_*)
 * - Community counts use `subscriptions_count` and `active_*`
 * - Errors may be `{ code, message, status }` including `instance_is_private`
 */
class PieFedService extends everything_sdk_1.BaseService {
    constructor() {
        super(...arguments);
        this.serviceDomain = process.env.PIEFED_SERVICE_DOMAIN;
        this.defaultInstance = process.env.PIEFED_DEFAULT_INSTANCE || 'piefed.world';
        this.buildPost = (postView) => __awaiter(this, void 0, void 0, function* () {
            const id = this.inputAtNonDefaultInstance(postView.post.id.toString(), this.inputInfo.instance || '');
            const title = postView.post.title;
            const postSubreddit = this.inputAtNonDefaultInstance(postView.community.name, new URL(postView.community.actor_id).host);
            const subredditNamePrefixed = `r/${postSubreddit}`;
            const numComments = postView.counts.comments;
            const permalink = `/r/${postSubreddit}/comments/${id}`;
            const author = this.inputAtNonDefaultInstance(postView.creator.user_name, new URL(postView.creator.actor_id).host);
            const authorFullname = `${everything_sdk_1.Kind.User}_${postView.creator.id}`;
            const ups = postView.counts.upvotes;
            const downs = postView.counts.downvotes;
            const score = postView.counts.score;
            const createdUtc = Math.floor(new Date(postView.post.published).getTime() / 1000);
            const name = `${everything_sdk_1.Kind.Post}_${id}`;
            const pinned = !!(postView.post.sticky || postView.post.instance_sticky);
            const url = postView.post.url || `https://${this.serviceDomain || this.defaultInstance}${permalink}`;
            const domain = postView.post.url ? new URL(url).hostname : `self.${postSubreddit}`;
            const selftext = postView.post.body || '';
            const isSelf = !!selftext && !postView.post.url;
            return yield everything_sdk_1.Everything.post({
                id,
                title: title || '',
                name,
                url,
                subreddit: postSubreddit,
                subreddit_name_prefixed: subredditNamePrefixed,
                num_comments: numComments,
                permalink,
                author,
                author_fullname: authorFullname,
                ups,
                downs,
                score,
                created: createdUtc,
                created_utc: createdUtc,
                is_self: isSelf,
                selftext,
                pinned,
                stickied: pinned,
                domain,
                over_18: postView.post.nsfw,
                thumbnail: postView.post.thumbnail_url || undefined,
            })
                .buildHtmlFromMarkdown()
                .buildMetadata(this.options);
        });
        this.buildComment = (commentView) => {
            const id = commentView.comment.id.toString();
            const parentId = getParentId(commentView);
            const postId = this.inputAtNonDefaultInstance(commentView.post.id.toString(), this.inputInfo.instance || '');
            const postSubreddit = this.inputAtNonDefaultInstance(commentView.community.name, new URL(commentView.community.actor_id).host);
            const subredditNamePrefixed = `r/${postSubreddit}`;
            const author = this.inputAtNonDefaultInstance(commentView.creator.user_name, new URL(commentView.creator.actor_id).host);
            const authorFullname = `${everything_sdk_1.Kind.User}_${commentView.creator.id}`;
            const ups = commentView.counts.upvotes;
            const downs = commentView.counts.downvotes;
            const score = commentView.counts.score;
            const createdUtc = Math.floor(new Date(commentView.comment.published).getTime() / 1000);
            // PieFed quirk: comment text is `body` (Lemmy uses `content`).
            const body = commentView.comment.body;
            const linkId = `${everything_sdk_1.Kind.Post}_${postId}`;
            const name = `${everything_sdk_1.Kind.Comment}_${id}`;
            const depth = commentView.comment.path.split('.').length - 2;
            const permalink = `/r/${postSubreddit}/comments/${postId}/_/${id}/`;
            const distinguished = !!commentView.comment.distinguished;
            return everything_sdk_1.Everything.comment({
                id,
                link_id: linkId,
                name,
                parent_id: parentId ? `${everything_sdk_1.Kind.Comment}_${parentId}` : linkId,
                subreddit: postSubreddit,
                subreddit_name_prefixed: subredditNamePrefixed,
                author,
                author_fullname: authorFullname,
                ups,
                downs,
                score,
                created_utc: createdUtc,
                created: createdUtc,
                body,
                depth,
                permalink,
                stickied: distinguished,
            }).buildHtmlFromMarkdown();
        };
        this.buildGroup = (communityView, subreddit) => {
            const createdUtc = Math.floor(new Date(communityView.counts.published || communityView.community.published).getTime() / 1000);
            const displayName = subreddit ||
                this.inputAtNonDefaultInstance(communityView.community.name, new URL(communityView.community.actor_id).host);
            return everything_sdk_1.Everything.group({
                name: `${everything_sdk_1.Kind.Group}_${communityView.community.id}`,
                display_name: displayName,
                display_name_prefixed: `r/${displayName}`,
                title: communityView.community.title || communityView.community.name,
                id: communityView.community.id.toString(),
                subscribers: communityView.counts.subscriptions_count,
                accounts_active: communityView.counts.active_daily,
                active_user_count: communityView.counts.active_monthly,
                created: createdUtc,
                created_utc: createdUtc,
                community_icon: communityView.community.icon || undefined,
                icon_img: communityView.community.icon || undefined,
                banner_img: communityView.community.banner || undefined,
                banner_background_image: communityView.community.banner || undefined,
                mobile_banner_image: communityView.community.banner || undefined,
                description: communityView.community.description || undefined,
                public_description: communityView.community.description || undefined,
                over18: communityView.community.nsfw,
            }).buildHtmlFromMarkdown();
        };
        this.buildUser = (personView) => {
            const published = personView.person.published;
            const createdUtc = published ? Math.floor(new Date(published).getTime() / 1000) : 0;
            const displayName = this.inputAtNonDefaultInstance(personView.person.user_name, new URL(personView.person.actor_id).host);
            return everything_sdk_1.Everything.user({
                icon_img: personView.person.avatar || undefined,
                name: displayName,
                id: personView.person.id.toString(),
                total_karma: 0,
                link_karma: personView.counts.post_count || 0,
                comment_karma: personView.counts.comment_count || 0,
                created_utc: createdUtc,
                created: createdUtc,
                subreddit: {
                    name: `${everything_sdk_1.Kind.Group}_${personView.person.id}`,
                    display_name: `u_${displayName}`,
                    display_name_prefixed: `u/${displayName}`,
                    description: personView.person.about || undefined,
                    public_description: personView.person.about || undefined,
                    subreddit_type: 'user',
                    url: `/user/${displayName}`,
                    icon_img: personView.person.avatar || undefined,
                    title: personView.person.title || undefined,
                    banner_img: personView.person.banner || undefined,
                },
            });
        };
        this.nestComments = (ids, flatComments) => {
            var _a, _b, _c;
            let rootId;
            const comments = {};
            for (const commentView of flatComments) {
                const parentId = getParentId(commentView);
                (_a = comments[parentId]) !== null && _a !== void 0 ? _a : (comments[parentId] = []);
                comments[parentId].push({ commentView, everythingComment: this.buildComment(commentView) });
                if (commentView.comment.id.toString() === ids.commentId) {
                    rootId = parentId;
                }
            }
            for (const commentId in comments) {
                for (const container of comments[commentId]) {
                    const replies = comments[container.commentView.comment.id] || [];
                    if (replies.length) {
                        container.everythingComment.data.replies = everything_sdk_1.Everything.list({
                            children: replies.map(entry => entry.everythingComment),
                        });
                    }
                }
            }
            return (_c = (_b = comments[rootId || '0']) === null || _b === void 0 ? void 0 : _b.map(container => container.everythingComment)) !== null && _c !== void 0 ? _c : [];
        };
        this.inputAtNonDefaultInstance = (input, instance) => instance && instance !== this.defaultInstance ? `${input}@${instance}` : input;
    }
    init(options) {
        this.options = options;
        return this;
    }
    setClient(input = '', { ids, group } = {}) {
        var _a, _b;
        const [primaryInput, inputInstance] = splitEntity(input);
        const [postId = '', postInstance] = (ids === null || ids === void 0 ? void 0 : ids.postId) ? splitEntity(ids.postId) : ['', undefined];
        const [, groupInstance] = group ? splitEntity(group) : ['', undefined];
        // AP home of the entity (for name@host query params / display). PieFed serves
        // federated objects through the local instance — never dial the remote host
        // (unlike Lemmy↔Lemmy), because remotes are often not PieFed `/api/alpha`.
        const homeInstance = (_a = (postId ? postInstance : groupInstance || inputInstance)) === null || _a === void 0 ? void 0 : _a.toLowerCase();
        const connectionInstance = this.defaultInstance.toLowerCase();
        const nameHome = (homeInstance || connectionInstance).toLowerCase();
        const inputAtInstance = primaryInput ? `${primaryInput}@${nameHome}` : undefined;
        this.client = new client_1.PieFedHttp({
            baseUrl: `https://${connectionInstance}`,
            headers: (_b = this.options) === null || _b === void 0 ? void 0 : _b.headers,
        });
        this.inputInfo = { primaryInput, inputAtInstance, instance: homeInstance, postId };
        return true;
    }
    getGroup(_a) {
        return __awaiter(this, arguments, void 0, function* ({ group }) {
            var _b;
            if (!this.setClient(group))
                return new everything_sdk_1.Unimplemented();
            const response = yield this.client.get('/api/alpha/community', {
                name: (_b = this.inputInfo.inputAtInstance) === null || _b === void 0 ? void 0 : _b.toLowerCase(),
            });
            return this.buildGroup(response.community_view, group);
        });
    }
    getPost(_a) {
        return __awaiter(this, arguments, void 0, function* ({ id, group }) {
            if (!this.setClient(group, { ids: { postId: id } }))
                return new everything_sdk_1.Unimplemented();
            const response = yield this.client.get('/api/alpha/post', {
                id: Number(this.inputInfo.postId),
            });
            return this.buildPost(response.post_view);
        });
    }
    getPosts(_a) {
        return __awaiter(this, arguments, void 0, function* ({ limit, page, sort, secondarySort, group }) {
            var _b;
            const _c = processFilters(limit, page, sort, secondarySort), { primarySort } = _c, filters = __rest(_c, ["primarySort"]);
            if (!this.setClient(group))
                return new everything_sdk_1.Unimplemented();
            const response = yield this.client.get('/api/alpha/post/list', Object.assign({ community_name: (_b = this.inputInfo.inputAtInstance) === null || _b === void 0 ? void 0 : _b.toLowerCase(), type_: 'All' }, filters));
            const posts = yield Promise.all(response.posts.map(this.buildPost));
            const nextPage = response.next_page != null ? String(response.next_page) : posts.length ? String(filters.page + 1) : null;
            return everything_sdk_1.Everything.list({
                after: posts.length ? nextPage : null,
                dist: posts.length,
                children: posts,
                before: filters.page > 1 ? String(filters.page - 1) : null,
            });
        });
    }
    getUser(_a) {
        return __awaiter(this, arguments, void 0, function* ({ username }) {
            var _b;
            if (!this.setClient(username))
                return new everything_sdk_1.Unimplemented();
            const response = yield this.client.get('/api/alpha/user', {
                username: (_b = this.inputInfo.inputAtInstance) === null || _b === void 0 ? void 0 : _b.toLowerCase(),
                include_content: false,
            });
            return this.buildUser(response.person_view);
        });
    }
    getUserDetails(_a) {
        return __awaiter(this, arguments, void 0, function* ({ limit, page, sort, secondarySort, userDetail, username, }) {
            var _b;
            const _c = processFilters(limit, page, sort, secondarySort), { primarySort } = _c, filters = __rest(_c, ["primarySort"]);
            if (!this.setClient(username))
                return new everything_sdk_1.Unimplemented();
            const response = yield this.client.get('/api/alpha/user', Object.assign({ username: (_b = this.inputInfo.inputAtInstance) === null || _b === void 0 ? void 0 : _b.toLowerCase(), include_content: true }, filters));
            const posts = response.posts || [];
            const comments = response.comments || [];
            switch (userDetail) {
                case everything_sdk_1.UserDetail.Comments:
                    return everything_sdk_1.Everything.list({
                        after: comments.length ? String(filters.page + 1) : null,
                        dist: comments.length,
                        children: comments.map(this.buildComment),
                        before: filters.page > 1 ? String(filters.page - 1) : null,
                    });
                case everything_sdk_1.UserDetail.Submitted:
                    return everything_sdk_1.Everything.list({
                        after: posts.length ? String(filters.page + 1) : null,
                        dist: posts.length,
                        children: yield Promise.all(posts.map(this.buildPost)),
                        before: filters.page > 1 ? String(filters.page - 1) : null,
                    });
                case everything_sdk_1.UserDetail.Overview: {
                    const details = [...(yield Promise.all(posts.map(this.buildPost))), ...comments.map(this.buildComment)];
                    switch (primarySort || 'New') {
                        case 'New':
                            details.sort((left, right) => right.data.created_utc - left.data.created_utc);
                            break;
                        case 'Old':
                            details.sort((left, right) => left.data.created_utc - right.data.created_utc);
                            break;
                        case 'Top':
                        case 'Hot':
                            details.sort((left, right) => right.data.score - left.data.score);
                            break;
                    }
                    return everything_sdk_1.Everything.list({
                        after: details.length ? String(filters.page + 1) : null,
                        dist: details.length,
                        children: details,
                        before: filters.page > 1 ? String(filters.page - 1) : null,
                    });
                }
                default:
                    return new everything_sdk_1.Unimplemented();
            }
        });
    }
    getNestedComments(_a) {
        return __awaiter(this, arguments, void 0, function* ({ ids, limit, depth, sort, group, }) {
            const filters = processCommentFilters(limit, sort);
            const post = yield this.getPost({ id: ids.postId, group });
            if (post instanceof everything_sdk_1.Unimplemented)
                return new everything_sdk_1.Unimplemented();
            if (!this.setClient(group, { ids }))
                return new everything_sdk_1.Unimplemented();
            const commentsResponse = yield this.client.get('/api/alpha/comment/list', Object.assign({ post_id: Number(this.inputInfo.postId), parent_id: ids.commentId ? Number(ids.commentId) : undefined, type_: 'All', max_depth: depth }, filters));
            const nestedComments = this.nestComments(ids, commentsResponse.comments);
            return [
                everything_sdk_1.Everything.list({
                    dist: 1,
                    children: [post],
                }),
                everything_sdk_1.Everything.list({
                    children: nestedComments,
                }),
            ];
        });
    }
}
exports.default = PieFedService;
function processFilters(limit, page, sort, secondarySort) {
    limit = Math.min(limit || 25, maxQuery);
    const pageNumber = Number(page || 1);
    let primarySort;
    if (sort) {
        primarySort = capitalizeFirstLetter(sort.toLowerCase());
        let combined = `${primarySort}${secondarySort ? capitalizeFirstLetter(secondarySort.toLowerCase()) : ''}`;
        // Reddit "top" + "day" → TopDay; PieFed also accepts bare Top.
        if (primarySort === 'Top' && secondarySort) {
            const period = capitalizeFirstLetter(secondarySort.toLowerCase());
            const mapped = period === 'All' ? 'TopAll' : `Top${period}`;
            combined = postSortTypes.includes(mapped) ? mapped : combined;
        }
        sort = postSortTypes.includes(combined)
            ? combined
            : postSortTypes.includes(primarySort)
                ? primarySort
                : undefined;
    }
    return {
        limit,
        page: pageNumber,
        sort,
        primarySort,
    };
}
function processCommentFilters(limit, sort) {
    limit = Math.min(limit || 25, maxQuery);
    if (sort) {
        sort = capitalizeFirstLetter(sort.toLowerCase());
        sort = commentSortTypes.includes(sort) ? sort : undefined;
    }
    return { limit, sort };
}
function getParentId(commentView) {
    const pathSegments = commentView.comment.path.split('.');
    return Number(pathSegments[pathSegments.length - 2]);
}
function capitalizeFirstLetter(str) {
    if (!str.length)
        return str;
    return str.charAt(0).toUpperCase() + str.slice(1);
}
/** Split Everything `host:entity` or PieFed/Lemmy `name@host` into [entity, host?]. */
function splitEntity(value) {
    const at = value.indexOf('@');
    if (at !== -1) {
        return [value.slice(0, at), value.slice(at + 1) || undefined];
    }
    const colon = value.lastIndexOf(':');
    if (colon !== -1 && value.includes('.', 0) && colon > value.indexOf('.')) {
        return [value.slice(colon + 1), value.slice(0, colon) || undefined];
    }
    return [value, undefined];
}
/**
 * Reddit `/api/morechildren` equivalent stub. PieFed returns trees from comment/list.
 */
function getMoreNestedComments(_options) {
    return __awaiter(this, void 0, void 0, function* () {
        return [everything_sdk_1.Everything.list({ dist: 0, children: [] }), everything_sdk_1.Everything.list({ children: [] })];
    });
}
