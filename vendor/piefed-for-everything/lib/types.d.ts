/** PieFed `/api/alpha` wire shapes used by the Everything adapter (subset). */
export type PieFedPerson = {
    id: number;
    user_name: string;
    title?: string | null;
    about?: string | null;
    about_html?: string | null;
    avatar?: string | null;
    banner?: string | null;
    actor_id: string;
    local: boolean;
    deleted: boolean;
    banned: boolean;
    bot: boolean;
    published?: string;
    instance_id?: number;
};
export type PieFedPersonAggregates = {
    person_id: number;
    post_count: number;
    comment_count: number;
    follower_count?: number;
    following_count?: number;
};
export type PieFedPersonView = {
    person: PieFedPerson;
    counts: PieFedPersonAggregates;
    is_admin?: boolean;
    activity_alert?: boolean;
};
export type PieFedCommunity = {
    id: number;
    name: string;
    title: string;
    description?: string | null;
    icon?: string | null;
    banner?: string | null;
    nsfw: boolean;
    actor_id: string;
    local: boolean;
    deleted: boolean;
    removed: boolean;
    hidden?: boolean;
    published: string;
    restricted_to_mods?: boolean;
};
export type PieFedCommunityAggregates = {
    id: number;
    subscriptions_count: number;
    total_subscriptions_count?: number;
    post_count?: number;
    post_reply_count?: number;
    published: string;
    active_daily?: number;
    active_weekly?: number;
    active_monthly?: number;
    active_6monthly?: number;
};
export type PieFedCommunityView = {
    community: PieFedCommunity;
    counts: PieFedCommunityAggregates;
    subscribed?: string;
    blocked?: boolean;
    activity_alert?: boolean;
};
export type PieFedPost = {
    id: number;
    user_id: number;
    community_id: number;
    title: string;
    body?: string | null;
    url?: string | null;
    thumbnail_url?: string | null;
    ap_id: string;
    local: boolean;
    deleted: boolean;
    removed: boolean;
    nsfw: boolean;
    locked: boolean;
    sticky: boolean;
    instance_sticky?: boolean;
    published: string;
    updated?: string | null;
    language_id?: number;
};
export type PieFedPostAggregates = {
    post_id: number;
    comments: number;
    score: number;
    upvotes: number;
    downvotes: number;
    published: string;
    newest_comment_time?: string;
    cross_posts?: number;
};
export type PieFedPostView = {
    post: PieFedPost;
    counts: PieFedPostAggregates;
    creator: PieFedPerson;
    community: PieFedCommunity;
    subscribed?: string;
    saved?: boolean;
    read?: boolean;
    hidden?: boolean;
    my_vote?: number;
    unread_comments?: number;
};
/** Comment body is `body` on PieFed (Lemmy uses `content`). */
export type PieFedComment = {
    id: number;
    user_id: number;
    post_id: number;
    body: string;
    path: string;
    ap_id: string;
    local: boolean;
    deleted: boolean;
    removed: boolean;
    distinguished?: boolean;
    locked?: boolean;
    published: string;
    updated?: string | null;
    language_id?: number;
};
export type PieFedCommentAggregates = {
    comment_id: number;
    score: number;
    upvotes: number;
    downvotes: number;
    published: string;
    child_count: number;
};
export type PieFedCommentView = {
    comment: PieFedComment;
    counts: PieFedCommentAggregates;
    creator: PieFedPerson;
    post: PieFedPost;
    community: PieFedCommunity;
    subscribed?: string;
    saved?: boolean;
    my_vote?: number;
};
export type ListPostsResponse = {
    posts: PieFedPostView[];
    next_page?: number | string | null;
};
export type GetPostResponse = {
    post_view: PieFedPostView;
    community_view?: PieFedCommunityView;
    cross_posts?: PieFedPostView[];
    moderators?: unknown[];
};
export type ListCommentsResponse = {
    comments: PieFedCommentView[];
    next_page?: number | string | null;
};
export type GetCommunityResponse = {
    community_view: PieFedCommunityView;
    moderators?: unknown[];
    discussion_languages?: number[];
};
export type GetUserResponse = {
    person_view: PieFedPersonView;
    posts?: PieFedPostView[];
    comments?: PieFedCommentView[];
    moderates?: unknown[];
};
