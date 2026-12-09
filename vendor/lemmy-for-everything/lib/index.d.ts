import { AutocompleteOptions, AutocompleteResult, Comment, CommentIds, EverythingData, GetGroupOptions, GetGroupResult, GetNestedCommentsOptions, GetNestedCommentsResult, GetPostOptions, GetPostResult, GetPostsOptions, GetPostsResult, GetUserDetailsOptions, GetUserDetailsResult, GetUserOptions, GetUserResult, Group, IService, Post, SearchOptions, SearchResult, ServiceOptions, User } from "everything-sdk";
import { CommentView, CommunityView, LemmyHttp, PersonView, PostView } from "lemmy-js-client";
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
    init(options?: ServiceOptions): typeof this;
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
export {};
