import { AutocompleteOptions, AutocompleteResult, BaseService, GetGroupOptions, GetGroupResult, GetNestedCommentsOptions, GetNestedCommentsResult, GetPostOptions, GetPostResult, GetPostsOptions, GetPostsResult, GetUserDetailsOptions, GetUserDetailsResult, GetUserOptions, GetUserResult, SearchOptions, SearchResult, ServiceOptions } from 'everything-sdk';
/**
 * Mbin REST adapter for Everything middleware.
 * Reads map Reddit-shaped IService methods onto `/api/entry*` and `/api/magazine*`.
 * Writes stay on BaseService (Unimplemented) for now.
 */
export default class MbinService extends BaseService {
    /** Public Everything host for permalinks / self urls. */
    readonly serviceDomain: string;
    /** Default Mbin instance hostname when group/user omit host. */
    readonly defaultInstance: string;
    init(options?: ServiceOptions): this;
    private headers;
    private ctx;
    /**
     * Mbin connection host. Federated magazine display names (`lemmy.world:tech`) are
     * NOT Mbin API hosts — those resolve on the default/configured Mbin instance.
     * Only a thing-id host (or env `MBIN_API_BASE` / default instance) selects the API.
     */
    private connectionHost;
    private resolveMagazine;
    private resolveUser;
    getGroup({ group }: GetGroupOptions): Promise<GetGroupResult>;
    getPosts({ limit, page, sort, secondarySort, group, }: GetPostsOptions): Promise<GetPostsResult>;
    getPost({ id }: GetPostOptions): Promise<GetPostResult>;
    getNestedComments({ ids, limit, depth, sort, group, }: GetNestedCommentsOptions): Promise<GetNestedCommentsResult>;
    getUser({ username }: GetUserOptions): Promise<GetUserResult>;
    getUserDetails({ limit, page, sort, userDetail, username, }: GetUserDetailsOptions): Promise<GetUserDetailsResult>;
    search({ group, query, limit, page, searchType, searchInGroup, }: SearchOptions): Promise<SearchResult>;
    autocomplete({ query, limit, exact, searchType, }: AutocompleteOptions): Promise<AutocompleteResult>;
}
/** @deprecated Alias for drop-in replacement of the old Lemmy-based kbin shim. */
export { MbinService as KbinService };
