# Everything Vercel

[![License](https://img.shields.io/badge/license-ISC-blue.svg)](LICENSE.md)

Everything Vercel hosts Reddit-shaped HTTP handlers on Vercel and delegates to `IService` adapters from the Everything SDK (Lemmy, Kbin).

## Vendored adapters

`lemmy-for-everything` and `everything-sdk` are vendored under `vendor/` so production installs do not require npm publish or GitHub package fetches (important on Vercel Hobby with GitHub API limits).

Refresh after changing those sibling repos:

```bash
npm run vendor:refresh
npm install
```

## Getting Started

1. Clone this repository (with sibling `everything-sdk` / `lemmy-for-everything` checkouts if refreshing vendor)
2. `npm install`
3. `npm run start:dev`
4. Call through Everything middleware, e.g. `https://everything.gripe/user/localhost:3000:<username>?everything-service=lemmy`

## License

Everything Vercel is licensed under the [ISC License](LICENSE.md).
