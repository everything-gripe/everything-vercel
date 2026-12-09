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
exports.getMoreNestedComments = getMoreNestedComments;
const everything_sdk_1 = require("everything-sdk");
const lemmy_js_client_1 = require("lemmy-js-client");
const maxQuery = 50;
class SearchTypeBase {
    constructor(lemmyService, searchResponse) {
        this.lemmyService = lemmyService;
        this.searchResponse = searchResponse;
    }
}
const CommunitySearchTypeBase = (SearchTypeBase);
const UserSearchTypeBase = (SearchTypeBase);
const PostSearchTypeBase = (SearchTypeBase);
class CommunitySearchType extends CommunitySearchTypeBase {
    filterResults(predicate) {
        //TODO: Consider moving much of this logic to the base
        this.searchResponse.communities = predicate
            ? this.searchResponse.communities.filter(communityView => predicate(communityView.community))
            : this.searchResponse.communities;
        return this;
    }
    buildResults() {
        return __awaiter(this, void 0, void 0, function* () {
            return this.searchResponse.communities.map(group => this.lemmyService.buildGroup(group));
        });
    }
}
CommunitySearchType.searchTypeName = "Communities";
class UserSearchType extends UserSearchTypeBase {
    filterResults(predicate) {
        this.searchResponse.users = predicate
            ? this.searchResponse.users.filter(personView => predicate(personView.person))
            : this.searchResponse.users;
        return this;
    }
    buildResults() {
        return __awaiter(this, void 0, void 0, function* () {
            return this.searchResponse.users.map(user => this.lemmyService.buildUser(user));
        });
    }
}
UserSearchType.searchTypeName = "Users";
class PostSearchType extends PostSearchTypeBase {
    filterResults(predicate) {
        this.searchResponse.posts = predicate
            ? this.searchResponse.posts.filter(postView => predicate(postView.post))
            : this.searchResponse.posts;
        return this;
    }
    buildResults() {
        return __awaiter(this, void 0, void 0, function* () {
            return yield Promise.all(this.searchResponse.posts.map(post => this.lemmyService.buildPost(post)));
        });
    }
}
PostSearchType.searchTypeName = "Posts";
const searchTypes = {
    [everything_sdk_1.SearchType.Group]: CommunitySearchType,
    [everything_sdk_1.SearchType.User]: UserSearchType,
    [everything_sdk_1.SearchType.Post]: PostSearchType
};
const kbin = 'kbin.social';
class LemmyService {
    constructor() {
        this.searchInstance = 'lemdro.id';
        this.serviceDomain = process.env.LEMMY_SERVICE_DOMAIN;
        this.defaultInstance = process.env.LEMMY_DEFAULT_INSTANCE;
        this.kbinDefaultInstance = process.env.LEMMY_DEFAULT_INSTANCE;
        this.buildInboxPrivateMessage = (pm) => {
            const createdUtc = Math.floor(new Date(pm.private_message.published).getTime() / 1000);
            const author = this.inputAtNonDefaultInstance(pm.creator.name, new URL(pm.creator.actor_id).host);
            const id = pm.private_message.id.toString();
            return everything_sdk_1.Everything.comment({
                id,
                name: `${everything_sdk_1.Kind.Comment}_${id}`,
                body: pm.private_message.content,
                author,
                author_fullname: `${everything_sdk_1.Kind.User}_${pm.creator.id}`,
                created_utc: createdUtc,
                created: createdUtc,
                score: 0,
                ups: 0,
                downs: 0,
                depth: 0,
                parent_id: `${everything_sdk_1.Kind.Comment}_${id}`,
                link_id: `${everything_sdk_1.Kind.Post}_${id}`,
                subreddit: 'messages',
                subreddit_name_prefixed: 'r/messages',
                permalink: `/message/inbox/${id}`,
            }).buildHtmlFromMarkdown();
        };
        this.buildPost = (postView) => __awaiter(this, void 0, void 0, function* () {
            const id = this.inputAtNonDefaultInstance(postView.post.id.toString(), this.inputInfo.instance || '');
            const title = postView.post.name;
            const postSubreddit = this.inputAtNonDefaultInstance(postView.community.name, new URL(postView.community.actor_id).host);
            const subredditNamePrefixed = `r/${postSubreddit}`;
            const numComments = postView.counts.comments;
            const permalink = `/r/${postSubreddit}/comments/${id}`;
            const author = this.inputAtNonDefaultInstance(postView.creator.name, new URL(postView.creator.actor_id).host);
            const authorFullname = `${everything_sdk_1.Kind.User}_${postView.creator.id}`;
            const ups = postView.counts.upvotes;
            const downs = postView.counts.downvotes;
            const score = postView.counts.score;
            const createdUtc = Math.floor(new Date(postView.post.published).getTime() / 1000);
            const name = `${everything_sdk_1.Kind.Post}_${id}`;
            const pinned = postView.post.featured_local || postView.post.featured_community;
            const url = postView.post.url || `https://${this.serviceDomain}${permalink}`;
            const domain = postView.post.url ? new URL(url).hostname : `self.${postSubreddit}`;
            const selftext = postView.post.body;
            const isSelf = !!selftext;
            return yield everything_sdk_1.Everything.post({
                id: id,
                title: title || '',
                name: name,
                url: url,
                subreddit: postSubreddit,
                subreddit_name_prefixed: subredditNamePrefixed,
                num_comments: numComments,
                permalink: permalink,
                author: author,
                author_fullname: authorFullname,
                ups: ups,
                downs: downs,
                score: score,
                created: createdUtc,
                created_utc: createdUtc,
                is_self: isSelf,
                selftext: selftext || '',
                pinned: pinned,
                stickied: pinned,
                domain: domain,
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
            const author = this.inputAtNonDefaultInstance(commentView.creator.name, new URL(commentView.creator.actor_id).host);
            const authorFullname = `${everything_sdk_1.Kind.User}_${commentView.creator.id}`;
            const ups = commentView.counts.upvotes;
            const downs = commentView.counts.downvotes;
            const score = commentView.counts.score;
            const createdUtc = Math.floor(new Date(commentView.comment.published).getTime() / 1000);
            const body = commentView.comment.content;
            const linkId = `${everything_sdk_1.Kind.Post}_${postId}`;
            const name = `${everything_sdk_1.Kind.Comment}_${id}`;
            // const count = commentView.counts.child_count
            const depth = commentView.comment.path.split('.').length - 2;
            const permalink = `/r/${postSubreddit}/comments/${postId}/_/${id}/`;
            const distinguished = commentView.comment.distinguished;
            return everything_sdk_1.Everything.comment({
                id: id,
                link_id: linkId,
                name: name,
                parent_id: parentId ? `${everything_sdk_1.Kind.Comment}_${parentId}` : linkId,
                subreddit: postSubreddit,
                subreddit_name_prefixed: subredditNamePrefixed,
                author: author,
                author_fullname: authorFullname,
                ups: ups,
                downs: downs,
                score: score,
                created_utc: createdUtc,
                created: createdUtc,
                body: body,
                // count: count || undefined,
                depth: depth,
                permalink: permalink,
                stickied: distinguished,
            })
                .buildHtmlFromMarkdown();
        };
        this.buildGroup = (communityView, subreddit) => {
            const createdUtc = Math.floor(new Date(communityView.counts.published).getTime() / 1000);
            const displayName = subreddit || this.inputAtNonDefaultInstance(communityView.community.name, new URL(communityView.community.actor_id).host);
            return everything_sdk_1.Everything.group({
                name: `${everything_sdk_1.Kind.Group}_${communityView.community.id}`,
                display_name: displayName,
                display_name_prefixed: `r/${displayName}`,
                title: communityView.community.name,
                id: communityView.community.id.toString(),
                subscribers: communityView.counts.subscribers,
                accounts_active: communityView.counts.users_active_day,
                active_user_count: communityView.counts.users_active_month,
                created: createdUtc,
                created_utc: createdUtc,
                community_icon: communityView.community.icon,
                icon_img: communityView.community.icon,
                banner_img: communityView.community.banner,
                banner_background_image: communityView.community.banner,
                mobile_banner_image: communityView.community.banner,
                description: communityView.community.description,
                // description_html: communityView.community.description,
                public_description: communityView.community.description,
                // public_description_html: communityView.community.description,
                over18: communityView.community.nsfw,
            })
                .buildHtmlFromMarkdown();
        };
        this.buildUser = (personView) => {
            const createdUtc = Math.floor(new Date(personView.person.published).getTime() / 1000);
            const displayName = this.inputAtNonDefaultInstance(personView.person.name, new URL(personView.person.actor_id).host);
            return everything_sdk_1.Everything.user({
                icon_img: personView.person.avatar,
                name: displayName,
                id: personView.person.id.toString(),
                // Lemmy 0.19 PersonAggregates no longer expose post/comment scores.
                total_karma: 0,
                link_karma: 0,
                comment_karma: 0,
                created_utc: createdUtc,
                created: createdUtc,
                subreddit: {
                    name: `${everything_sdk_1.Kind.Group}_${personView.person.id}`,
                    display_name: `u_${displayName}`,
                    display_name_prefixed: `u/${displayName}`,
                    description: personView.person.bio,
                    public_description: personView.person.bio,
                    subreddit_type: 'user',
                    url: `/user/${displayName}`,
                    icon_img: personView.person.avatar,
                    title: personView.person.display_name,
                    banner_img: personView.person.banner,
                }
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
                    // const more = container.commentView.counts.child_count - replies.length
                    // if (more > 0) {
                    //     replies.push(Everything.moreComments({
                    //         parent_id: container.everythingComment.data.id,
                    //         depth: container.everythingComment.data.depth + 1,
                    //         id: container.everythingComment.data.id,
                    //         name: `${Kind.Comment}_more`,
                    //         count: more,
                    //         children: ['more']
                    //     }))
                    // }
                    if (replies.length) {
                        container.everythingComment.data.replies = everything_sdk_1.Everything.list({
                            children: replies.map(container => container.everythingComment),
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
    /** Authenticated calls against the logged-in user's home instance (JWT in `options.headers`). */
    setAuthClient(instance) {
        var _a;
        const instanceOrDefault = (instance || this.defaultInstance).toLowerCase();
        this.client = new lemmy_js_client_1.LemmyHttp(`https://${instanceOrDefault}`, { headers: (_a = this.options) === null || _a === void 0 ? void 0 : _a.headers });
        this.inputInfo = { primaryInput: '', inputAtInstance: undefined, instance, postId: '' };
        return true;
    }
    setClientForThing(parsed) {
        var _a;
        const instanceOrDefault = (parsed.instance || this.defaultInstance).toLowerCase();
        this.client = new lemmy_js_client_1.LemmyHttp(`https://${instanceOrDefault}`, { headers: (_a = this.options) === null || _a === void 0 ? void 0 : _a.headers });
        this.inputInfo = {
            primaryInput: '',
            inputAtInstance: undefined,
            instance: parsed.instance,
            postId: parsed.kind === everything_sdk_1.Kind.Post ? parsed.numericId : '',
        };
        return true;
    }
    resolveCommunityId(group) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            if (!this.setClient(group))
                return undefined;
            const communityResponse = yield this.client.getCommunity({
                name: (_a = this.inputInfo.inputAtInstance) === null || _a === void 0 ? void 0 : _a.toLowerCase(),
            });
            return communityResponse.community_view.community.id;
        });
    }
    lemmyScore(direction) {
        if (direction === 1)
            return 1;
        if (direction === -1)
            return -1;
        return 0;
    }
    vote(_a) {
        return __awaiter(this, arguments, void 0, function* ({ id, direction }) {
            const parsed = parseThingId(id);
            if (!this.setClientForThing(parsed))
                return new everything_sdk_1.Unimplemented();
            const score = this.lemmyScore(direction);
            if (parsed.kind === everything_sdk_1.Kind.Comment) {
                yield this.client.likeComment({ comment_id: Number(parsed.numericId), score });
            }
            else {
                yield this.client.likePost({ post_id: Number(parsed.numericId), score });
            }
            return { id: parsed.numericId, likes: direction };
        });
    }
    save(_a) {
        return __awaiter(this, arguments, void 0, function* ({ id, save }) {
            const parsed = parseThingId(id);
            if (!this.setClientForThing(parsed))
                return new everything_sdk_1.Unimplemented();
            if (parsed.kind === everything_sdk_1.Kind.Comment) {
                yield this.client.saveComment({ comment_id: Number(parsed.numericId), save });
            }
            else {
                yield this.client.savePost({ post_id: Number(parsed.numericId), save });
            }
            return new everything_sdk_1.Success();
        });
    }
    subscribe(_a) {
        return __awaiter(this, arguments, void 0, function* ({ group, action }) {
            var _b;
            const communityId = yield this.resolveCommunityId(group);
            if (communityId === undefined)
                return new everything_sdk_1.Unimplemented();
            if (!this.setAuthClient((_b = this.inputInfo) === null || _b === void 0 ? void 0 : _b.instance))
                return new everything_sdk_1.Unimplemented();
            const communityResponse = yield this.client.followCommunity({
                community_id: communityId,
                follow: action === 'sub',
            });
            return this.buildGroup(communityResponse.community_view, group);
        });
    }
    submitPost(_a) {
        return __awaiter(this, arguments, void 0, function* ({ group, title, text, url }) {
            var _b;
            const communityId = yield this.resolveCommunityId(group);
            if (communityId === undefined)
                return new everything_sdk_1.Unimplemented();
            if (!this.setAuthClient((_b = this.inputInfo) === null || _b === void 0 ? void 0 : _b.instance))
                return new everything_sdk_1.Unimplemented();
            const postResponse = yield this.client.createPost({
                name: title,
                community_id: communityId,
                body: text,
                url: text ? undefined : url,
            });
            this.inputInfo = Object.assign(Object.assign({}, this.inputInfo), { instance: this.inputInfo.instance, postId: postResponse.post_view.post.id.toString() });
            return this.buildPost(postResponse.post_view);
        });
    }
    submitComment(_a) {
        return __awaiter(this, arguments, void 0, function* ({ parentId, text }) {
            const parsed = parseThingId(parentId);
            if (!this.setClientForThing(parsed))
                return new everything_sdk_1.Unimplemented();
            let postId;
            let parentCommentId;
            if (parsed.kind === everything_sdk_1.Kind.Comment) {
                parentCommentId = Number(parsed.numericId);
                const commentResponse = yield this.client.getComment({ id: parentCommentId });
                postId = commentResponse.comment_view.post.id;
                this.inputInfo = Object.assign(Object.assign({}, this.inputInfo), { postId: postId.toString() });
            }
            else {
                postId = Number(parsed.numericId);
            }
            const commentResponse = yield this.client.createComment({
                content: text,
                post_id: postId,
                parent_id: parentCommentId,
            });
            return this.buildComment(commentResponse.comment_view);
        });
    }
    edit(_a) {
        return __awaiter(this, arguments, void 0, function* ({ id, text }) {
            const parsed = parseThingId(id);
            if (!this.setClientForThing(parsed))
                return new everything_sdk_1.Unimplemented();
            if (parsed.kind === everything_sdk_1.Kind.Comment) {
                const commentResponse = yield this.client.editComment({
                    comment_id: Number(parsed.numericId),
                    content: text,
                });
                return this.buildComment(commentResponse.comment_view);
            }
            const postResponse = yield this.client.editPost({
                post_id: Number(parsed.numericId),
                body: text,
            });
            return this.buildPost(postResponse.post_view);
        });
    }
    delete(_a) {
        return __awaiter(this, arguments, void 0, function* ({ id }) {
            const parsed = parseThingId(id);
            if (!this.setClientForThing(parsed))
                return new everything_sdk_1.Unimplemented();
            if (parsed.kind === everything_sdk_1.Kind.Comment) {
                yield this.client.deleteComment({ comment_id: Number(parsed.numericId), deleted: true });
            }
            else {
                yield this.client.deletePost({ post_id: Number(parsed.numericId), deleted: true });
            }
            return new everything_sdk_1.Success();
        });
    }
    getMe() {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            if (!this.setAuthClient())
                return new everything_sdk_1.Unimplemented();
            const site = yield this.client.getSite();
            const localUser = (_a = site.my_user) === null || _a === void 0 ? void 0 : _a.local_user_view;
            if (!localUser)
                return new everything_sdk_1.Unimplemented();
            return this.buildUser({
                person: localUser.person,
                counts: localUser.counts,
                is_admin: false,
            });
        });
    }
    getInbox(_a) {
        return __awaiter(this, arguments, void 0, function* ({ where, limit, page }) {
            var _b;
            if (!this.setAuthClient())
                return new everything_sdk_1.Unimplemented();
            const filters = {
                limit: Math.min(limit !== null && limit !== void 0 ? limit : maxQuery, maxQuery),
                page: Number(page || 1),
                unread_only: where === 'unread',
            };
            if (where === 'sent') {
                const site = yield this.client.getSite();
                const creatorId = (_b = site.my_user) === null || _b === void 0 ? void 0 : _b.local_user_view.person.id;
                if (creatorId === undefined)
                    return new everything_sdk_1.Unimplemented();
                const pmResponse = yield this.client.getPrivateMessages(Object.assign(Object.assign({}, filters), { creator_id: creatorId }));
                const children = pmResponse.private_messages.map(pm => this.buildInboxPrivateMessage(pm));
                children.sort((a, b) => b.data.created_utc - a.data.created_utc);
                return everything_sdk_1.Everything.list({
                    dist: children.length,
                    children,
                });
            }
            const [repliesResponse, mentionsResponse, pmResponse] = yield Promise.all([
                this.client.getReplies(filters),
                this.client.getPersonMentions(filters),
                this.client.getPrivateMessages(filters),
            ]);
            const children = [];
            for (const reply of repliesResponse.replies) {
                this.inputInfo = Object.assign(Object.assign({}, this.inputInfo), { instance: new URL(reply.community.actor_id).host, postId: reply.post.id.toString() });
                children.push(this.buildComment(reply));
            }
            for (const mention of mentionsResponse.mentions) {
                this.inputInfo = Object.assign(Object.assign({}, this.inputInfo), { instance: new URL(mention.community.actor_id).host, postId: mention.post.id.toString() });
                children.push(this.buildComment(mention));
            }
            for (const pm of pmResponse.private_messages) {
                children.push(this.buildInboxPrivateMessage(pm));
            }
            children.sort((a, b) => b.data.created_utc - a.data.created_utc);
            return everything_sdk_1.Everything.list({
                dist: children.length,
                children: children.slice(0, filters.limit),
            });
        });
    }
    markRead(_a) {
        return __awaiter(this, arguments, void 0, function* ({ ids }) {
            if (!this.setAuthClient())
                return new everything_sdk_1.Unimplemented();
            for (const id of ids) {
                const parsed = parseThingId(id);
                const numericId = Number(parsed.numericId);
                try {
                    yield this.client.markPrivateMessageAsRead({
                        private_message_id: numericId,
                        read: true,
                    });
                    continue;
                }
                catch (_b) {
                    // not a private message id
                }
                const replies = yield this.client.getReplies({ limit: maxQuery, unread_only: true });
                const reply = replies.replies.find(r => r.comment.id === numericId);
                if (reply) {
                    yield this.client.markCommentReplyAsRead({
                        comment_reply_id: reply.comment_reply.id,
                        read: true,
                    });
                    continue;
                }
                const mentions = yield this.client.getPersonMentions({ limit: maxQuery, unread_only: true });
                const mention = mentions.mentions.find(m => m.comment.id === numericId);
                if (mention) {
                    yield this.client.markPersonMentionAsRead({
                        person_mention_id: mention.person_mention.id,
                        read: true,
                    });
                }
            }
            return new everything_sdk_1.Success();
        });
    }
    setClient(input = '', { ids, group, search } = {}) {
        var _a;
        // Everything public URLs use host:entity; Lemmy wire format uses name@host.
        const [primaryInput, inputInstance] = splitEntity(input);
        const [postId = '', postInstance] = (ids === null || ids === void 0 ? void 0 : ids.postId) ? splitEntity(ids.postId) : ['', undefined];
        const [, groupInstance] = group ? splitEntity(group) : ['', undefined];
        const instance = (postId ? postInstance : groupInstance || inputInstance);
        const instanceOrDefault = instance || this.defaultInstance;
        const connectionInstance = instanceOrDefault === kbin ? this.kbinDefaultInstance : search ? this.searchInstance : instanceOrDefault;
        const inputAtInstance = primaryInput ? `${primaryInput}@${instanceOrDefault}` : undefined;
        this.client = new lemmy_js_client_1.LemmyHttp(`https://${connectionInstance.toLowerCase()}`, { headers: (_a = this.options) === null || _a === void 0 ? void 0 : _a.headers });
        this.inputInfo = { primaryInput, inputAtInstance, instance, postId };
        return true;
    }
    getGroup(_a) {
        return __awaiter(this, arguments, void 0, function* ({ group }) {
            var _b;
            if (!this.setClient(group))
                return new everything_sdk_1.Unimplemented();
            const communityResponse = yield this.client.getCommunity({
                name: (_b = this.inputInfo.inputAtInstance) === null || _b === void 0 ? void 0 : _b.toLowerCase()
            });
            return this.buildGroup(communityResponse.community_view, group);
        });
    }
    autocomplete(_a) {
        return __awaiter(this, arguments, void 0, function* ({ query, limit, exact, searchType }) {
            if (this.defaultInstance == kbin || !this.setClient(query, { search: true }))
                return new everything_sdk_1.Unimplemented();
            //TODO: Consider combining with similar function below
            //TODO: Consider using type_ "All" when more than one type is available.
            const search = (_a) => __awaiter(this, void 0, void 0, function* () {
                var { searchType } = _a, filters = __rest(_a, ["searchType"]);
                const searchResponse = yield this.client.search(Object.assign({ type_: searchType.searchTypeName, listing_type: this.inputInfo.instance ? "Local" : "All", sort: "TopAll" }, filters));
                return new searchType(this, searchResponse)
                    .filterResults(result => exact
                    ? result.name.toLowerCase() === filters.q.toLowerCase()
                    : result.name.toLowerCase().startsWith(filters.q.toLowerCase()))
                    .buildResults();
            });
            let filters = processAutocompleteFilters(limit, this.inputInfo.primaryInput, exact, searchType);
            const results = [];
            if (!Array.isArray(filters)) {
                filters = [filters];
            }
            for (const result of filters.map(search)) {
                results.push(...yield result);
            }
            return everything_sdk_1.Everything.list({
                dist: results.length,
                children: results
            });
        });
    }
    search(_a) {
        return __awaiter(this, arguments, void 0, function* ({ group, query, limit, page, sort, secondarySort, searchType, searchInGroup }) {
            if (this.defaultInstance == kbin || !this.setClient(query, { group, search: true }))
                return new everything_sdk_1.Unimplemented();
            const search = (_a) => __awaiter(this, void 0, void 0, function* () {
                var { searchType } = _a, filters = __rest(_a, ["searchType"]);
                const searchResponse = yield this.client.search(Object.assign({ community_name: searchInGroup ? group === null || group === void 0 ? void 0 : group.toLowerCase() : undefined, type_: searchType.searchTypeName, 
                    // listing_type: this.inputInfo!.instance ? "Local" : "All",
                    sort: "TopAll" }, filters));
                return new searchType(this, searchResponse)
                    .buildResults();
            });
            let filters = processSearchFilters(limit, page, sort, secondarySort, this.inputInfo.primaryInput, searchType);
            const results = [];
            if (!Array.isArray(filters)) {
                filters = [filters];
            }
            for (const result of filters.map(search)) {
                results.push(...yield result);
            }
            return everything_sdk_1.Everything.list({
                dist: results.length,
                children: results
            });
        });
    }
    getNestedComments(_a) {
        return __awaiter(this, arguments, void 0, function* ({ ids, limit, depth, sort, group }) {
            const filters = processCommentFilters(limit, sort);
            const post = yield this.getPost({ id: ids.postId, group });
            if (post instanceof everything_sdk_1.Unimplemented)
                return new everything_sdk_1.Unimplemented();
            if (!this.setClient(group, { ids }))
                return new everything_sdk_1.Unimplemented();
            const commentsResponse = yield this.client.getComments(Object.assign({ post_id: Number(this.inputInfo.postId), parent_id: ids.commentId ? Number(ids.commentId) : undefined, type_: "All", max_depth: depth }, filters));
            const nestedComments = this.nestComments(ids, commentsResponse.comments);
            // const everythingPost = post.data.children[0].data
            //
            // const more = everythingPost.num_comments - commentsResponse.comments.length
            // if (more > 0) {
            //     nestedComments.push(Everything.moreComments({
            //         parent_id: everythingPost.id,
            //         depth: 0,
            //         id: everythingPost.parent_id,
            //         name: `${Kind.MoreComments}_more`,
            //         count: more,
            //         children: ['more']
            //     }))
            // }
            return [
                everything_sdk_1.Everything.list({
                    dist: 1,
                    children: [post],
                }),
                everything_sdk_1.Everything.list({
                    children: nestedComments,
                })
            ];
        });
    }
    getPost(_a) {
        return __awaiter(this, arguments, void 0, function* ({ id, group }) {
            if (!this.setClient(group, { ids: { postId: id } }))
                return new everything_sdk_1.Unimplemented();
            const postResponse = yield this.client.getPost({
                id: Number(this.inputInfo.postId)
            });
            return yield this.buildPost(postResponse.post_view);
        });
    }
    getPosts(_a) {
        return __awaiter(this, arguments, void 0, function* ({ limit, page, sort, secondarySort, group }) {
            var _b;
            const _c = processFilters(limit, page, sort, secondarySort), { primarySort } = _c, filters = __rest(_c, ["primarySort"]);
            if (!this.setClient(group))
                return new everything_sdk_1.Unimplemented();
            if (this.defaultInstance === kbin && !this.inputInfo.inputAtInstance)
                return new everything_sdk_1.Unimplemented();
            const postsResponse = yield this.client.getPosts(Object.assign({ community_name: (_b = this.inputInfo.inputAtInstance) === null || _b === void 0 ? void 0 : _b.toLowerCase(), type_: "All" }, filters));
            const posts = yield Promise.all(postsResponse.posts.map(this.buildPost));
            return everything_sdk_1.Everything.list({
                after: posts.length ? (filters.page + 1).toString() : null,
                dist: posts.length,
                children: posts,
                before: filters.page > 1 ? (filters.page - 1).toString() : null
            });
        });
    }
    getUser(_a) {
        return __awaiter(this, arguments, void 0, function* ({ username }) {
            var _b;
            if (!this.setClient(username))
                return new everything_sdk_1.Unimplemented();
            // Lemmy 0.19 rejects limit:0 on getPersonDetails ("unknown"); omit limit
            // when we only need the person_view for /user/.../about.
            const personDetailsResponse = yield this.client.getPersonDetails({
                username: (_b = this.inputInfo.inputAtInstance) === null || _b === void 0 ? void 0 : _b.toLowerCase(),
            });
            return this.buildUser(personDetailsResponse.person_view);
        });
    }
    getUserDetails(_a) {
        return __awaiter(this, arguments, void 0, function* ({ limit, page, sort, secondarySort, userDetail, username }) {
            var _b;
            const _c = processFilters(limit, page, sort, secondarySort), { primarySort } = _c, filters = __rest(_c, ["primarySort"]);
            if (!this.setClient(username))
                return new everything_sdk_1.Unimplemented();
            const personDetailsResponse = yield this.client.getPersonDetails(Object.assign({ username: (_b = this.inputInfo.inputAtInstance) === null || _b === void 0 ? void 0 : _b.toLowerCase() }, filters));
            const posts = personDetailsResponse.posts;
            const comments = personDetailsResponse.comments;
            switch (userDetail) {
                case everything_sdk_1.UserDetail.Comments:
                    return everything_sdk_1.Everything.list({
                        after: comments.length ? (filters.page + 1).toString() : null,
                        dist: comments.length,
                        children: comments.map(this.buildComment),
                        before: filters.page > 1 ? (filters.page - 1).toString() : null
                    });
                case everything_sdk_1.UserDetail.Submitted:
                    return everything_sdk_1.Everything.list({
                        after: posts.length ? (filters.page + 1).toString() : null,
                        dist: posts.length,
                        children: yield Promise.all(posts.map(this.buildPost)),
                        before: filters.page > 1 ? (filters.page - 1).toString() : null
                    });
                case everything_sdk_1.UserDetail.Overview:
                    const details = [...yield Promise.all(posts.map(this.buildPost)), ...comments.map(this.buildComment)];
                    switch (primarySort || 'New') {
                        case 'New':
                            details.sort((left, right) => right.data.created_utc - left.data.created_utc);
                            break;
                        case 'Old':
                            details.sort((left, right) => left.data.created_utc - right.data.created_utc);
                            break;
                        case 'Top':
                            details.sort((left, right) => right.data.score - left.data.score);
                            break;
                        case 'Hot':
                            // Lemmy 0.19 removed aggregate hot_rank; score is the closest local stand-in.
                            details.sort((left, right) => right.data.score - left.data.score);
                            break;
                    }
                    return everything_sdk_1.Everything.list({
                        after: details.length ? (filters.page + 1).toString() : null,
                        dist: details.length,
                        children: details,
                        before: filters.page > 1 ? (filters.page - 1).toString() : null
                    });
                default:
                    return new everything_sdk_1.Unimplemented();
            }
        });
    }
}
exports.default = LemmyService;
function processFilters(limit, page, sort, secondarySort) {
    limit = Math.min(limit, maxQuery);
    const pageNumber = Number(page || 1);
    let primarySort;
    if (sort) {
        primarySort = capitalizeFirstLetter(sort.toLowerCase());
        sort = `${primarySort}${secondarySort ? capitalizeFirstLetter(secondarySort.toLowerCase()) : ''}`;
        sort = sortTypes.includes(sort) ? sort : sortTypes.includes(primarySort) ? primarySort : undefined;
    }
    return {
        limit,
        page: pageNumber,
        sort: sort,
        primarySort
    };
}
function processCommentFilters(limit, sort) {
    limit = Math.min(limit, maxQuery);
    if (sort) {
        sort = capitalizeFirstLetter(sort.toLowerCase());
        sort = commentSortTypes.includes(sort) ? sort : undefined;
    }
    return {
        limit,
        sort: sort
    };
}
function processSearchTypeFilters(filters, searchType) {
    const createFilter = (searchType) => (Object.assign(Object.assign({}, filters), { searchType: searchTypes[searchType] }));
    return Array.isArray(searchType)
        ? searchType.map(createFilter)
        : createFilter(searchType);
}
function processSearchFilters(limit, page, sort, secondarySort, query, searchType) {
    limit = Math.min(estimateSearchLimit(limit, query), maxQuery);
    const filters = Object.assign({ q: query }, processFilters(limit, page, sort, secondarySort));
    return processSearchTypeFilters(filters, searchType);
}
function processAutocompleteFilters(limit, query, exact, searchType) {
    limit = exact ? Math.min(estimateSearchLimit(limit, query), maxQuery) : Math.min(limit, maxQuery);
    const filters = { limit, q: query };
    return processSearchTypeFilters(filters, searchType);
}
function estimateSearchLimit(autocompleteLimit, query, scalingFactor = 8) {
    const maxQueryLength = 25;
    const normalizedQueryLength = query.length / maxQueryLength;
    const inverseNormalizedQueryLength = 1 - normalizedQueryLength;
    return Math.max(autocompleteLimit, Math.round(autocompleteLimit * (1 + inverseNormalizedQueryLength * scalingFactor)));
}
function getParentId(commentView) {
    const pathSegments = commentView.comment.path.split('.');
    return Number(pathSegments[pathSegments.length - 2]);
}
function capitalizeFirstLetter(str) {
    if (str.length === 0) {
        return str;
    }
    const firstChar = str.charAt(0).toUpperCase();
    const restOfString = str.slice(1);
    return firstChar + restOfString;
}
/** Parse Reddit-style fullnames (`t3_123`, `t1_456`) or bare ids with optional `@instance`. */
function parseThingId(id) {
    if (id.startsWith(`${everything_sdk_1.Kind.Post}_`)) {
        const [numericId, instance] = splitEntity(id.slice(`${everything_sdk_1.Kind.Post}_`.length));
        return { kind: everything_sdk_1.Kind.Post, numericId, instance };
    }
    if (id.startsWith(`${everything_sdk_1.Kind.Comment}_`)) {
        const [numericId, instance] = splitEntity(id.slice(`${everything_sdk_1.Kind.Comment}_`.length));
        return { kind: everything_sdk_1.Kind.Comment, numericId, instance };
    }
    const [numericId, instance] = splitEntity(id);
    return { kind: everything_sdk_1.Kind.Post, numericId, instance };
}
/** Split Everything `host:entity` or Lemmy `name@host` into [entity, host?]. */
function splitEntity(value) {
    const at = value.indexOf('@');
    if (at !== -1) {
        return [value.slice(0, at), value.slice(at + 1) || undefined];
    }
    // host:entity — host contains dots; entity is the last colon segment
    const colon = value.lastIndexOf(':');
    if (colon !== -1 && value.includes('.', 0) && colon > value.indexOf('.')) {
        return [value.slice(colon + 1), value.slice(0, colon) || undefined];
    }
    return [value, undefined];
}
// export function buildHtmlRedirect(path) {
//     if (path.matches)
// }
/**
 * Reddit `/api/morechildren` equivalent. Lemmy returns full comment trees from `getComments`;
 * this stub satisfies clients that call the route without loading extra children.
 */
function getMoreNestedComments(_options) {
    return __awaiter(this, void 0, void 0, function* () {
        return [
            everything_sdk_1.Everything.list({ dist: 0, children: [] }),
            everything_sdk_1.Everything.list({ children: [] }),
        ];
    });
}
const sortTypes = ["Active", "Hot", "New", "Old", "TopDay", "TopWeek", "TopMonth", "TopYear", "TopAll", "MostComments", "NewComments", "TopHour", "TopSixHour", "TopTwelveHour", "TopThreeMonths", "TopSixMonths", "TopNineMonths"];
const commentSortTypes = ["Hot", "Top", "New", "Old"];
