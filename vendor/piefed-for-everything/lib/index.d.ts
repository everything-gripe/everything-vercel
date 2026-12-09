import { BaseService, Comment, CommentIds, EverythingData, GetGroupOptions, GetGroupResult, GetNestedCommentsOptions, GetNestedCommentsResult, GetPostOptions, GetPostResult, GetPostsOptions, GetPostsResult, GetUserDetailsOptions, GetUserDetailsResult, GetUserOptions, GetUserResult, Group, IService, Post, ServiceOptions, User } from 'everything-sdk';
import { PieFedHttp } from './client';
import { PieFedCommentView, PieFedCommunityView, PieFedPersonView, PieFedPostView } from './types';
type InputInfo = {
    primaryInput: string;
    inputAtInstance: string | undefined;
    instance: string | undefined;
    postId: string;
};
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
export default class PieFedService extends BaseService {
    readonly serviceDomain: string | undefined;
    readonly defaultInstance: string;
    options?: ServiceOptions;
    client?: PieFedHttp;
    inputInfo?: InputInfo;
    init(options?: ServiceOptions): IService;
    setClient(input?: string, { ids, group }?: {
        ids?: CommentIds;
        group?: string;
    }): this is {
        client: PieFedHttp;
        inputInfo: InputInfo;
    };
    getGroup({ group }: GetGroupOptions): Promise<GetGroupResult>;
    getPost({ id, group }: GetPostOptions): Promise<GetPostResult>;
    getPosts({ limit, page, sort, secondarySort, group }: GetPostsOptions): Promise<GetPostsResult>;
    getUser({ username }: GetUserOptions): Promise<GetUserResult>;
    getUserDetails({ limit, page, sort, secondarySort, userDetail, username, }: GetUserDetailsOptions): Promise<GetUserDetailsResult>;
    getNestedComments({ ids, limit, depth, sort, group, }: GetNestedCommentsOptions): Promise<GetNestedCommentsResult>;
    buildPost: (postView: PieFedPostView) => Promise<EverythingData<Post>>;
    buildComment: (commentView: PieFedCommentView) => EverythingData<Comment>;
    buildGroup: (communityView: PieFedCommunityView, subreddit?: string) => EverythingData<Group>;
    buildUser: (personView: PieFedPersonView) => EverythingData<User>;
    nestComments: (ids: CommentIds, flatComments: PieFedCommentView[]) => Array<EverythingData<Comment>>;
    inputAtNonDefaultInstance: (input: string, instance: string) => string;
}
/** Split Everything `host:entity` or PieFed/Lemmy `name@host` into [entity, host?]. */
export declare function splitEntity(value: string): [string, string | undefined];
/**
 * Reddit `/api/morechildren` equivalent stub. PieFed returns trees from comment/list.
 */
export declare function getMoreNestedComments(_options: GetNestedCommentsOptions): Promise<GetNestedCommentsResult>;
export {};
