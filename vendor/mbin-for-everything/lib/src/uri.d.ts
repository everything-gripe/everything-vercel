/**
 * Everything public URLs use `host:entity`.
 * Mbin/ActivityPub wire forms often use `name@host` or `@user@host`.
 * Accept both on input; emit `host:entity` for non-default instances.
 */
export type ParsedEntity = {
    entity: string;
    host?: string;
};
/** Split Everything `host:entity` or AP `name@host` / `@user@host` into parts. */
export declare function splitEntity(value: string): ParsedEntity;
/** Format for Everything-facing ids / display names. */
export declare function formatEntity(entity: string, host: string | undefined, defaultInstance: string): string;
/**
 * Mbin magazine path name: local `random` or federated `technology@lemmy.world`.
 */
export declare function toMbinMagazineName(group: string, defaultInstance: string): string;
/**
 * Mbin user path name: local `alice` or federated `@alice@instance`
 * (`/api/users/name/{username}` expects the leading `@` for remote users).
 */
export declare function toMbinUsername(username: string, defaultInstance: string): string;
/** Parse magazine AP name into Everything display form. */
export declare function magazineDisplayName(magazineName: string, defaultInstance: string): string;
/** Parse Mbin user.username / apId into Everything display form. */
export declare function userDisplayName(usernameOrApId: string, defaultInstance: string): string;
export type ParsedThingId = {
    kind: 'post' | 'comment';
    numericId: string;
    instance?: string;
};
/** Parse Reddit-style fullnames (`t3_123`, `t1_456`) or bare ids with optional host. */
export declare function parseThingId(id: string, postKind?: string, commentKind?: string): ParsedThingId;
