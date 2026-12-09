# Everything Vercel

[![License](https://img.shields.io/badge/license-ISC-blue.svg)](LICENSE.md)

Everything Vercel hosts Reddit-shaped HTTP handlers on Vercel and delegates to `IService` adapters from the Everything SDK (Lemmy, Mbin, PieFed).

## Vendored adapters

`lemmy-for-everything`, `mbin-for-everything`, `piefed-for-everything`, and `everything-sdk` are vendored under `vendor/` so production installs do not require npm publish or GitHub package fetches (important on Vercel Hobby with GitHub API limits).

Refresh after changing those sibling repos:

```bash
npm run vendor:refresh
npm install
```

### `DEFAULT_SERVICES`

Service selection lives in `api/_util.js`:

```js
export const DEFAULT_SERVICES = {
  lemmy: LemmyService,
  mbin: MbinService,
  kbin: MbinService, // alias for the old kbin subdomain / query value
  piefed: PieFedService,
}
```

### Mbin

Point clients at Mbin with `?everything-service=mbin` (or host `mbin.*.gripe`). Configure:

| Env | Default | Meaning |
| --- | --- | --- |
| `MBIN_API_BASE` | _(unset)_ | Full origin, e.g. `https://kbin.earth` |
| `MBIN_DEFAULT_INSTANCE` | `kbin.earth` | Hostname when groups/users omit a host |
| `MBIN_SERVICE_DOMAIN` | `mbin.z.gripe` | Public Everything domain for self urls |

### PieFed

Register with `?everything-service=piefed` (or host `piefed.*.gripe`). The adapter targets PieFed `/api/alpha` (Lemmy-compatible with field divergences such as comment `body` vs Lemmy `content`). Configure:

| Env | Default | Meaning |
| --- | --- | --- |
| `PIEFED_DEFAULT_INSTANCE` | `piefed.world` | PieFed host used for all `/api/alpha` calls |
| `PIEFED_SERVICE_DOMAIN` | _(unset)_ | Public host for self-post URLs |

## Getting Started

1. Clone this repository (with sibling `everything-sdk` / `lemmy-for-everything` / `kbin-for-everything` / `piefed-for-everything` checkouts if refreshing vendor)
2. `npm install`
3. `npm run start:dev`
4. Call through Everything middleware, e.g. `https://everything.gripe/r/random?everything-service=mbin`

## Write and session routes (Reddit → `IService`)

| Reddit path | `IService` method | Notes |
|-------------|-------------------|--------|
| `POST /api/vote` | `vote` | Form: `id`, `dir` (-1/0/1) |
| `POST /api/save` | `save` | `save: true` |
| `POST /api/unsave` | `save` | `save: false` |
| `POST /api/subscribe` | `subscribe` | `sr`, `action` (`sub`/`unsub`) |
| `POST /api/submit` | `submitPost` | `sr`, `title`, `text` or `url` |
| `POST /api/comment` | `submitComment` | `thing_id`, `text` |
| `POST /api/editusertext` | `edit` | `thing_id`, `text` |
| `POST /api/del` | `delete` | `id` |
| `GET /api/v1/me` | `getMe` | Bearer / Everything-wrapped token |
| `GET /message/inbox` (+`.json`) | `getInbox` | `where=inbox` |
| `GET /message/unread` | `getInbox` | `where=unread` |
| `GET /message/sent` | `getInbox` | `where=sent` |
| `POST /api/read_message` | `markRead` | Optional; adapter-dependent |

`Authorization` is forwarded to adapters (native Lemmy JWT or Everything OAuth bearer JSON with `accessToken`).

## License

Everything Vercel is licensed under the [ISC License](LICENSE.md).
