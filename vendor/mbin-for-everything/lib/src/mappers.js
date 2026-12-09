"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildPost = buildPost;
exports.buildComment = buildComment;
exports.buildGroup = buildGroup;
exports.buildUser = buildUser;
exports.nestComments = nestComments;
exports.mapSort = mapSort;
exports.mapCommentSort = mapCommentSort;
const everything_sdk_1 = require("everything-sdk");
const uri_1 = require("./uri");
function imageUrl(image) {
    return image?.storageUrl || image?.sourceUrl || undefined;
}
function createdUtc(iso) {
    if (!iso)
        return 0;
    return Math.floor(new Date(iso).getTime() / 1000);
}
function scoreOf(uv, dv, favourites) {
    const ups = (uv ?? 0) + (favourites ?? 0);
    const downs = dv ?? 0;
    return { ups, downs, score: ups - downs };
}
function buildPost(entry, ctx) {
    const postSubreddit = (0, uri_1.magazineDisplayName)(entry.magazine.name, ctx.defaultInstance);
    // Entry ids are scoped to the Mbin connection instance, never the magazine AP origin.
    const postId = (0, uri_1.formatEntity)(String(entry.entryId), ctx.connectionInstance !== ctx.defaultInstance ? ctx.connectionInstance : undefined, ctx.defaultInstance);
    const author = (0, uri_1.userDisplayName)(entry.user.apId || entry.user.username, ctx.defaultInstance);
    const { ups, downs, score } = scoreOf(entry.uv, entry.dv, entry.favourites);
    const created = createdUtc(entry.createdAt);
    const permalink = `/r/${postSubreddit}/comments/${postId}`;
    const isSelf = !entry.url;
    const selftext = entry.body || '';
    const url = entry.url || `https://${ctx.serviceDomain || ctx.defaultInstance}${permalink}`;
    const domain = entry.domain?.name || (entry.url ? safeHostname(entry.url) : `self.${postSubreddit}`);
    const pinned = !!entry.isPinned;
    return everything_sdk_1.Everything.post({
        id: postId,
        title: entry.title || '',
        name: `${everything_sdk_1.Kind.Post}_${postId}`,
        url,
        subreddit: postSubreddit,
        subreddit_name_prefixed: `r/${postSubreddit}`,
        num_comments: entry.numComments ?? 0,
        permalink,
        author,
        author_fullname: `${everything_sdk_1.Kind.User}_${entry.user.userId}`,
        ups,
        downs,
        score,
        created,
        created_utc: created,
        is_self: isSelf,
        selftext,
        pinned,
        stickied: pinned,
        domain,
        over_18: !!entry.isAdult,
    }).buildHtmlFromMarkdown();
}
function buildComment(comment, ctx, opts) {
    const id = String(comment.commentId);
    const author = (0, uri_1.userDisplayName)(comment.user.apId || comment.user.username, ctx.defaultInstance);
    const { ups, downs, score } = scoreOf(comment.uv, comment.dv, comment.favourites);
    const created = createdUtc(comment.createdAt);
    const linkId = `${everything_sdk_1.Kind.Post}_${opts.postId}`;
    const parentId = comment.parentId
        ? `${everything_sdk_1.Kind.Comment}_${comment.parentId}`
        : linkId;
    const depth = opts.depth ?? 0;
    const permalink = `/r/${opts.subreddit}/comments/${opts.postId}/_/${id}/`;
    const everythingComment = everything_sdk_1.Everything.comment({
        id,
        link_id: linkId,
        name: `${everything_sdk_1.Kind.Comment}_${id}`,
        parent_id: parentId,
        subreddit: opts.subreddit,
        subreddit_name_prefixed: `r/${opts.subreddit}`,
        author,
        author_fullname: `${everything_sdk_1.Kind.User}_${comment.user.userId}`,
        ups,
        downs,
        score,
        created_utc: created,
        created,
        body: comment.body || '',
        depth,
        permalink,
    }).buildHtmlFromMarkdown();
    const children = comment.children || [];
    if (children.length) {
        everythingComment.data.replies = everything_sdk_1.Everything.list({
            children: children.map(child => buildComment(child, ctx, {
                postId: opts.postId,
                subreddit: opts.subreddit,
                depth: depth + 1,
            })),
        });
    }
    return everythingComment;
}
function buildGroup(magazine, ctx, displayNameOverride) {
    const displayName = displayNameOverride || (0, uri_1.magazineDisplayName)(magazine.name, ctx.defaultInstance);
    const created = createdUtc(magazine.createdAt);
    const icon = imageUrl(magazine.icon);
    const banner = imageUrl(magazine.banner);
    return everything_sdk_1.Everything.group({
        name: `${everything_sdk_1.Kind.Group}_${magazine.magazineId}`,
        display_name: displayName,
        display_name_prefixed: `r/${displayName}`,
        title: magazine.title || magazine.name,
        id: String(magazine.magazineId),
        subscribers: magazine.subscriptionsCount ?? 0,
        created,
        created_utc: created,
        community_icon: icon,
        icon_img: icon,
        banner_img: banner,
        banner_background_image: banner,
        mobile_banner_image: banner,
        description: magazine.description || '',
        public_description: magazine.description || '',
        over18: !!magazine.isAdult,
    }).buildHtmlFromMarkdown();
}
function buildUser(user, ctx) {
    const displayName = (0, uri_1.userDisplayName)(user.apId || user.username, ctx.defaultInstance);
    const created = createdUtc(user.createdAt);
    const avatar = imageUrl(user.avatar);
    const about = 'about' in user ? user.about || '' : '';
    const cover = 'cover' in user ? imageUrl(user.cover) : undefined;
    return everything_sdk_1.Everything.user({
        icon_img: avatar,
        name: displayName,
        id: String(user.userId),
        total_karma: 0,
        link_karma: 0,
        comment_karma: 0,
        created_utc: created,
        created,
        subreddit: {
            name: `${everything_sdk_1.Kind.Group}_${user.userId}`,
            display_name: `u_${displayName}`,
            display_name_prefixed: `u/${displayName}`,
            description: about,
            public_description: about,
            subreddit_type: 'user',
            url: `/user/${displayName}`,
            icon_img: avatar,
            title: user.title || displayName,
            banner_img: cover,
        },
    });
}
/** Flatten nested Mbin comments and rebuild a Reddit-shaped tree (or take roots as-is). */
function nestComments(comments, ctx, opts) {
    // Prefer API-provided nesting when present
    const hasNestedChildren = comments.some(c => Array.isArray(c.children) && c.children.length > 0);
    if (hasNestedChildren || comments.every(c => !c.parentId)) {
        let roots = comments;
        if (opts.rootCommentId) {
            const found = findComment(comments, Number(opts.rootCommentId));
            roots = found ? [found] : [];
        }
        return roots.map(c => buildComment(c, ctx, { postId: opts.postId, subreddit: opts.subreddit, depth: 0 }));
    }
    // Flat list with parentId — nest locally
    const byParent = new Map();
    for (const comment of comments) {
        const key = comment.parentId ?? 'root';
        const list = byParent.get(key) || [];
        list.push(comment);
        byParent.set(key, list);
    }
    const attach = (parentKey, depth) => {
        const kids = byParent.get(parentKey) || [];
        return kids.map(comment => {
            const built = buildComment(comment, ctx, {
                postId: opts.postId,
                subreddit: opts.subreddit,
                depth,
            });
            const replies = attach(comment.commentId, depth + 1);
            if (replies.length) {
                built.data.replies = everything_sdk_1.Everything.list({ children: replies });
            }
            return built;
        });
    };
    if (opts.rootCommentId) {
        const root = comments.find(c => String(c.commentId) === opts.rootCommentId);
        if (!root)
            return [];
        const built = buildComment(root, ctx, { postId: opts.postId, subreddit: opts.subreddit, depth: 0 });
        const replies = attach(root.commentId, 1);
        if (replies.length)
            built.data.replies = everything_sdk_1.Everything.list({ children: replies });
        return [built];
    }
    return attach('root', 0);
}
function findComment(comments, id) {
    for (const comment of comments) {
        if (comment.commentId === id)
            return comment;
        if (comment.children?.length) {
            const found = findComment(comment.children, id);
            if (found)
                return found;
        }
    }
    return undefined;
}
function safeHostname(url) {
    try {
        return new URL(url).hostname;
    }
    catch {
        return '';
    }
}
function mapSort(sort, secondarySort) {
    const primary = (sort || 'hot').toLowerCase();
    switch (primary) {
        case 'new':
            return { sort: 'newest' };
        case 'old':
            return { sort: 'oldest' };
        case 'top': {
            const time = mapTopTime(secondarySort);
            return { sort: 'top', time };
        }
        case 'controversial':
        case 'commented':
            return { sort: 'commented' };
        case 'rising':
        case 'active':
            return { sort: 'active' };
        case 'hot':
        default:
            return { sort: 'hot' };
    }
}
function mapTopTime(secondary) {
    switch ((secondary || 'all').toLowerCase()) {
        case 'hour':
            return '3h';
        case 'day':
            return '1d';
        case 'week':
            return '1w';
        case 'month':
            return '1m';
        case 'year':
            return '1y';
        case 'all':
        default:
            return 'all';
    }
}
function mapCommentSort(sort) {
    switch ((sort || 'hot').toLowerCase()) {
        case 'new':
            return 'newest';
        case 'old':
            return 'oldest';
        case 'top':
            return 'top';
        case 'hot':
        case 'confidence':
        case 'best':
        default:
            return 'hot';
    }
}
