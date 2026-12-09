import { type EverythingData, type Comment, type Group, type Post, type User } from 'everything-sdk';
import type { MbinComment, MbinEntry, MbinMagazine, MbinUser, MbinUserRef } from './types';
export type MapperContext = {
    defaultInstance: string;
    serviceDomain?: string;
    connectionInstance: string;
};
export declare function buildPost(entry: MbinEntry, ctx: MapperContext): EverythingData<Post>;
export declare function buildComment(comment: MbinComment, ctx: MapperContext, opts: {
    postId: string;
    subreddit: string;
    depth?: number;
}): EverythingData<Comment>;
export declare function buildGroup(magazine: MbinMagazine, ctx: MapperContext, displayNameOverride?: string): EverythingData<Group>;
export declare function buildUser(user: MbinUser | MbinUserRef, ctx: MapperContext): EverythingData<User>;
/** Flatten nested Mbin comments and rebuild a Reddit-shaped tree (or take roots as-is). */
export declare function nestComments(comments: MbinComment[], ctx: MapperContext, opts: {
    postId: string;
    subreddit: string;
    rootCommentId?: string;
}): Array<EverythingData<Comment>>;
export declare function mapSort(sort?: string, secondarySort?: string): {
    sort: string;
    time?: string;
};
export declare function mapCommentSort(sort?: string): string;
