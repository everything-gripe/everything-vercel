/** Minimal Mbin REST shapes used by the adapter (not exhaustive). */
export type MbinImage = {
    filePath?: string | null;
    sourceUrl?: string | null;
    storageUrl?: string | null;
};
export type MbinMagazineRef = {
    magazineId: number;
    name: string;
    icon?: MbinImage | null;
    banner?: MbinImage | null;
    apId?: string | null;
    apProfileId?: string | null;
};
export type MbinMagazine = MbinMagazineRef & {
    title?: string | null;
    description?: string | null;
    subscriptionsCount?: number;
    entryCount?: number;
    entryCommentCount?: number;
    postCount?: number;
    postCommentCount?: number;
    isAdult?: boolean;
};
export type MbinUserRef = {
    userId: number;
    username: string;
    title?: string | null;
    avatar?: MbinImage | null;
    apId?: string | null;
    apProfileId?: string | null;
    createdAt?: string;
};
export type MbinUser = MbinUserRef & {
    about?: string | null;
    cover?: MbinImage | null;
    followersCount?: number;
    isBot?: boolean;
    isAdmin?: boolean;
};
export type MbinDomain = {
    domainId?: number;
    name?: string;
};
export type MbinEntry = {
    entryId: number;
    magazine: MbinMagazineRef;
    user: MbinUserRef;
    domain?: MbinDomain | null;
    title: string;
    url?: string | null;
    body?: string | null;
    image?: MbinImage | null;
    lang?: string;
    isAdult?: boolean;
    uv?: number;
    dv?: number;
    favourites?: number;
    numComments?: number;
    isPinned?: boolean;
    isOc?: boolean;
    type?: string;
    slug?: string | null;
    createdAt: string;
    editedAt?: string | null;
    apId?: string | null;
    visibility?: string;
};
export type MbinComment = {
    commentId: number;
    user: MbinUserRef;
    magazine?: MbinMagazineRef;
    entryId: number;
    parentId?: number | null;
    rootId?: number | null;
    body?: string | null;
    uv?: number;
    dv?: number;
    favourites?: number;
    isAdult?: boolean;
    createdAt: string;
    editedAt?: string | null;
    childCount?: number;
    children?: MbinComment[] | null;
    visibility?: string;
    apId?: string | null;
};
export type MbinPagination = {
    count?: number;
    currentPage?: number;
    maxPage?: number;
    perPage?: number;
};
export type MbinListResponse<T> = {
    items: T[];
    pagination?: MbinPagination;
    apActors?: unknown[];
    apObjects?: unknown[];
};
export type MbinContentItem = {
    entry?: MbinEntry | null;
    entryComment?: MbinComment | null;
    post?: unknown;
    postComment?: unknown;
};
