import assert from 'node:assert/strict'
import {
    lemmyAuthHeaders,
    parseVoteDirection,
    readFormBody,
    resolveSubreddit,
} from '../api/_helpers.js'

assert.deepEqual(
    lemmyAuthHeaders({
        headers: {
            authorization: `Bearer ${encodeURIComponent(JSON.stringify({ accessToken: 'jwt-here' }))}`,
        },
    }),
    { Authorization: 'Bearer jwt-here' },
)

assert.deepEqual(
    lemmyAuthHeaders({ headers: { authorization: 'Bearer lemmy-jwt' } }),
    { Authorization: 'Bearer lemmy-jwt' },
)

assert.equal(parseVoteDirection('1'), 1)
assert.equal(parseVoteDirection('-1'), -1)
assert.equal(parseVoteDirection('0'), 0)
assert.equal(parseVoteDirection('bad'), undefined)

assert.deepEqual(readFormBody({ body: 'id=t3_x&dir=1' }), { id: 't3_x', dir: '1' })
assert.equal(resolveSubreddit('foo', { query: { group: 'lemmy.example:main' } }), 'lemmy.example:main:foo')

console.log('smoke-helpers: ok')