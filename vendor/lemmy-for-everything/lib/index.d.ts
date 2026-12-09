import { AutocompleteOptions, AutocompleteResult, Comment, CommentIds, DeleteOptions, DeleteResult, EditOptions, EditResult, EverythingData, GetGroupOptions, GetGroupResult, GetInboxOptions, GetInboxResult, GetMeResult, GetNestedCommentsOptions, GetNestedCommentsResult, GetPostOptions, GetPostResult, GetPostsOptions, GetPostsResult, GetUserDetailsOptions, GetUserDetailsResult, GetUserOptions, GetUserResult, Group, IService, Kind, MarkReadOptions, MarkReadResult, Post, SaveOptions, SaveResult, SearchOptions, SearchResult, ServiceOptions, SubmitCommentOptions, SubmitCommentResult, SubmitPostOptions, SubmitPostResult, SubscribeOptions, SubscribeResult, User, VoteDirection, VoteOptions, VoteResult } from "everything-sdk";
import { CommentView, CommunityView, LemmyHttp, PersonView, PostView, PrivateMessageView } from "lemmy-js-client";
type ParsedThingId = {
    kind: Kind.Post | Kind.Comment;
    numericId: string;
    instance?: string;
};
interface InputInfo {
    primaryInput: string;
    inputAtInstance: string | undefined;
    instance: string | undefined;
    postId: string;
}
export default class LemmyService implements IService {
    readonly searchInstance = "lemdro.id";
    readonly serviceDomain: string | undefined;
    readonly defaultInstance: string;
    readonly kbinDefaultInstance: string;
    options?: ServiceOptions;
    client?: LemmyHttp;
    inputInfo?: InputInfo;
    init(options?: ServiceOptions): IService;
    /** Authenticated calls against the logged-in user's home instance (JWT in `options.headers`). */
    setAuthClient(instance?: string): this is {
        client: LemmyHttp;
        inputInfo: InputInfo;
    };
    setClientForThing(parsed: ParsedThingId): this is {
        client: LemmyHttp;
        inputInfo: InputInfo;
    };
    resolveCommunityId(group: string): Promise<number | undefined>;
    lemmyScore(direction: VoteDirection): number;
    vote({ id, direction }: VoteOptions): Promise<VoteResult>;
    save({ id, save }: SaveOptions): Promise<SaveResult>;
    subscribe({ group, action }: SubscribeOptions): Promise<SubscribeResult>;
    submitPost({ group, title, text, url }: SubmitPostOptions): Promise<SubmitPostResult>;
    submitComment({ parentId, text }: SubmitCommentOptions): Promise<SubmitCommentResult>;
    edit({ id, text }: EditOptions): Promise<EditResult>;
    delete({ id }: DeleteOptions): Promise<DeleteResult>;
    getMe(): Promise<GetMeResult>;
    getInbox({ where, limit, page }: GetInboxOptions): Promise<GetInboxResult>;
    markRead({ ids }: MarkReadOptions): Promise<MarkReadResult>;
    buildInboxPrivateMessage: (pm: PrivateMessageView) => EverythingData<Comment>;
    setClient(input?: string, { ids, group, search }?: {
        ids?: CommentIds;
        group?: string;
        search?: boolean;
    }): this is {
        client: LemmyHttp;
        inputInfo: InputInfo;
    };
    getGroup({ group }: GetGroupOptions): Promise<GetGroupResult>;
    autocomplete({ query, limit, exact, searchType }: AutocompleteOptions): Promise<AutocompleteResult>;
    search({ group, query, limit, page, sort, secondarySort, searchType, searchInGroup }: SearchOptions): Promise<SearchResult>;
    getNestedComments({ ids, limit, depth, sort, group }: GetNestedCommentsOptions): Promise<GetNestedCommentsResult>;
    getPost({ id, group }: GetPostOptions): Promise<GetPostResult>;
    getPosts({ limit, page, sort, secondarySort, group }: GetPostsOptions): Promise<GetPostsResult>;
    getUser({ username }: GetUserOptions): Promise<GetUserResult>;
    getUserDetails({ limit, page, sort, secondarySort, userDetail, username }: GetUserDetailsOptions): Promise<GetUserDetailsResult>;
    buildPost: (postView: PostView) => Promise<EverythingData<Post>>;
    buildComment: (commentView: CommentView) => EverythingData<Comment>;
    buildGroup: (communityView: CommunityView, subreddit?: string) => EverythingData<Group>;
    buildUser: (personView: PersonView) => EverythingData<User>;
    nestComments: (ids: CommentIds, flatComments: CommentView[]) => Array<EverythingData<Comment>>;
    inputAtNonDefaultInstance: (input: string, instance: string) => string;
}
/**
 * Reddit `/api/morechildren` equivalent. Lemmy returns full comment trees from `getComments`;
 * this stub satisfies clients that call the route without loading extra children.
 */
export declare function getMoreNestedComments(_options: GetNestedCommentsOptions): Promise<GetNestedCommentsResult>;
export {};
