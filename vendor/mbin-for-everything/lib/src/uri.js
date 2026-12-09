"use strict";
/**
 * Everything public URLs use `host:entity`.
 * Mbin/ActivityPub wire forms often use `name@host` or `@user@host`.
 * Accept both on input; emit `host:entity` for non-default instances.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.splitEntity = splitEntity;
exports.formatEntity = formatEntity;
exports.toMbinMagazineName = toMbinMagazineName;
exports.toMbinUsername = toMbinUsername;
exports.magazineDisplayName = magazineDisplayName;
exports.userDisplayName = userDisplayName;
exports.parseThingId = parseThingId;
/** Split Everything `host:entity` or AP `name@host` / `@user@host` into parts. */
function splitEntity(value) {
    const trimmed = value.trim();
    if (!trimmed)
        return { entity: '' };
    // @user@host or user@host
    if (trimmed.includes('@')) {
        const withoutLeading = trimmed.startsWith('@') ? trimmed.slice(1) : trimmed;
        const at = withoutLeading.indexOf('@');
        if (at !== -1) {
            return {
                entity: withoutLeading.slice(0, at),
                host: withoutLeading.slice(at + 1) || undefined,
            };
        }
        return { entity: withoutLeading };
    }
    // host:entity — host contains dots; entity is the last colon segment
    const colon = trimmed.lastIndexOf(':');
    if (colon !== -1 && trimmed.includes('.') && colon > trimmed.indexOf('.')) {
        return {
            entity: trimmed.slice(colon + 1),
            host: trimmed.slice(0, colon) || undefined,
        };
    }
    return { entity: trimmed };
}
/** Format for Everything-facing ids / display names. */
function formatEntity(entity, host, defaultInstance) {
    if (!host || host.toLowerCase() === defaultInstance.toLowerCase()) {
        return entity;
    }
    return `${host}:${entity}`;
}
/**
 * Mbin magazine path name: local `random` or federated `technology@lemmy.world`.
 */
function toMbinMagazineName(group, defaultInstance) {
    const { entity, host } = splitEntity(group);
    if (!entity)
        return '';
    if (!host || host.toLowerCase() === defaultInstance.toLowerCase()) {
        return entity;
    }
    return `${entity}@${host}`;
}
/**
 * Mbin user path name: local `alice` or federated `@alice@instance`
 * (`/api/users/name/{username}` expects the leading `@` for remote users).
 */
function toMbinUsername(username, defaultInstance) {
    const { entity, host } = splitEntity(username);
    if (!entity)
        return '';
    if (!host || host.toLowerCase() === defaultInstance.toLowerCase()) {
        return entity;
    }
    return `@${entity}@${host}`;
}
/** Parse magazine AP name into Everything display form. */
function magazineDisplayName(magazineName, defaultInstance) {
    const { entity, host } = splitEntity(magazineName);
    return formatEntity(entity, host, defaultInstance);
}
/** Parse Mbin user.username / apId into Everything display form. */
function userDisplayName(usernameOrApId, defaultInstance) {
    const { entity, host } = splitEntity(usernameOrApId);
    return formatEntity(entity, host, defaultInstance);
}
/** Parse Reddit-style fullnames (`t3_123`, `t1_456`) or bare ids with optional host. */
function parseThingId(id, postKind = 't3', commentKind = 't1') {
    if (id.startsWith(`${postKind}_`)) {
        const { entity, host } = splitEntity(id.slice(`${postKind}_`.length));
        return { kind: 'post', numericId: entity, instance: host };
    }
    if (id.startsWith(`${commentKind}_`)) {
        const { entity, host } = splitEntity(id.slice(`${commentKind}_`.length));
        return { kind: 'comment', numericId: entity, instance: host };
    }
    const { entity, host } = splitEntity(id);
    return { kind: 'post', numericId: entity, instance: host };
}
