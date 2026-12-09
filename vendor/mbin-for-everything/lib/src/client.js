"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MbinHttpError = void 0;
exports.resolveApiBase = resolveApiBase;
exports.mbinFetch = mbinFetch;
class MbinHttpError extends Error {
    constructor(status, body, url) {
        super(`Mbin HTTP ${status} for ${url}: ${body.slice(0, 200)}`);
        this.status = status;
        this.body = body;
    }
}
exports.MbinHttpError = MbinHttpError;
/** Resolve API root: `MBIN_API_BASE` or `https://{instance}`. */
function resolveApiBase(instance, defaultInstance, apiBaseEnv) {
    const fromEnv = (apiBaseEnv ?? process.env.MBIN_API_BASE)?.replace(/\/$/, '');
    if (fromEnv)
        return fromEnv;
    const host = (instance || defaultInstance).toLowerCase();
    return `https://${host}`;
}
async function mbinFetch(path, { baseUrl, headers }, query) {
    const url = new URL(path.startsWith('http') ? path : `${baseUrl}${path}`);
    if (query) {
        for (const [key, value] of Object.entries(query)) {
            if (value === undefined || value === null || value === '')
                continue;
            url.searchParams.set(key, String(value));
        }
    }
    const response = await fetch(url, {
        headers: {
            accept: 'application/json',
            ...(headers || {}),
        },
    });
    const text = await response.text();
    if (!response.ok) {
        throw new MbinHttpError(response.status, text, url.toString());
    }
    if (!text)
        return {};
    return JSON.parse(text);
}
