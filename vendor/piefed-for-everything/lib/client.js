"use strict";
/** Minimal PieFed `/api/alpha` HTTP client. */
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PieFedHttp = exports.PieFedApiError = void 0;
class PieFedApiError extends Error {
    constructor(status, message, body) {
        super(message);
        this.name = 'PieFedApiError';
        this.status = status;
        this.body = body;
    }
}
exports.PieFedApiError = PieFedApiError;
function buildQuery(params) {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
        if (value === undefined || value === null || value === '')
            continue;
        search.set(key, String(value));
    }
    const qs = search.toString();
    return qs ? `?${qs}` : '';
}
class PieFedHttp {
    constructor(options) {
        this.baseUrl = options.baseUrl.replace(/\/$/, '');
        this.headers = Object.assign({}, (options.headers || {}));
        this.fetchImpl = options.fetchImpl || fetch;
    }
    get(path_1) {
        return __awaiter(this, arguments, void 0, function* (path, params = {}) {
            const url = `${this.baseUrl}${path}${buildQuery(params)}`;
            const response = yield this.fetchImpl(url, {
                method: 'GET',
                headers: Object.assign({ accept: 'application/json' }, this.headers),
            });
            let body;
            try {
                body = yield response.json();
            }
            catch (_a) {
                body = undefined;
            }
            if (!response.ok) {
                const message = (body === null || body === void 0 ? void 0 : body.message) || (body === null || body === void 0 ? void 0 : body.error) || `PieFed HTTP ${response.status}`;
                throw new PieFedApiError(response.status, String(message), body);
            }
            // PieFed sometimes returns 200 with an error envelope.
            if (body && typeof body === 'object' && body.status === 'error') {
                throw new PieFedApiError(response.status, String(body.message || body.code || 'PieFed error'), body);
            }
            return body;
        });
    }
}
exports.PieFedHttp = PieFedHttp;
