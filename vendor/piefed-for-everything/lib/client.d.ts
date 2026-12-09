/** Minimal PieFed `/api/alpha` HTTP client. */
export type PieFedErrorBody = {
    code?: string | number;
    message?: string;
    status?: string;
};
export declare class PieFedApiError extends Error {
    readonly status: number;
    readonly body: PieFedErrorBody | undefined;
    constructor(status: number, message: string, body?: PieFedErrorBody);
}
export type PieFedClientOptions = {
    baseUrl: string;
    headers?: Record<string, string>;
    fetchImpl?: typeof fetch;
};
export declare class PieFedHttp {
    readonly baseUrl: string;
    readonly headers: Record<string, string>;
    readonly fetchImpl: typeof fetch;
    constructor(options: PieFedClientOptions);
    get<T>(path: string, params?: Record<string, string | number | boolean | undefined | null>): Promise<T>;
}
