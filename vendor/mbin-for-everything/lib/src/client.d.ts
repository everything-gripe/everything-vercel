export type MbinClientOptions = {
    baseUrl: string;
    headers?: Record<string, string>;
};
export declare class MbinHttpError extends Error {
    readonly status: number;
    readonly body: string;
    constructor(status: number, body: string, url: string);
}
/** Resolve API root: `MBIN_API_BASE` or `https://{instance}`. */
export declare function resolveApiBase(instance: string | undefined, defaultInstance: string, apiBaseEnv?: string): string;
export declare function mbinFetch<T>(path: string, { baseUrl, headers }: MbinClientOptions, query?: Record<string, string | number | boolean | undefined | null>): Promise<T>;
