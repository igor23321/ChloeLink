import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const root = 'https://demo.example/ChloeLink/'
function setup() {
  const listeners = {}
  const stored = new Set()
  const removed = []
  const cache = {
    async addAll(requests) {
      for (const req of requests) stored.add(req.url)
    },
    async match(req) {
      return stored.has(req.url || req) ? 'offline' : undefined
    },
  }
  const caches = {
    open: async () => cache,
    keys: async () => ['another-site', 'chloe-link//ChloeLink//old', 'chloe-link//ChloeLink//new'],
    delete: async (key) => removed.push(key),
  }
  const self = {
    registration: { scope: root },
    addEventListener: (type, fn) => (listeners[type] = fn),
    skipWaiting() {},
    clients: { claim() {} },
  }
  runInNewContext(readFileSync('offline.js', 'utf8'), {
    Request,
    URL,
    caches,
    self,
    revision: 'new',
    assets: ['index.html', 'bloom.webp'],
    fetch: async () => {
      throw new Error('test offline')
    },
  })
  const run = (type, request = {}) => {
    let result
    const use = (p) => (result = p)
    listeners[type]({ request, waitUntil: use, respondWith: use })
    return result
  }
  return { run, removed }
}
test('offline start works with query parameters and cache is scoped to the current Pages project', async () => {
  const { run, removed } = setup()
  await run('install')
  await run('activate')
  assert.deepEqual(removed, ['chloe-link//ChloeLink//old'])
  const go = (url) => run('fetch', { url, method: 'GET', mode: 'navigate' })
  assert.equal(await go(root + '?v=3'), 'offline')
  assert.equal(await go(root + 'index.html'), 'offline')
  assert.equal(await run('fetch', new Request(root + 'bloom.webp')), 'offline')
  assert.equal(go('https://demo.example/OtherApp/'), undefined)
  assert.equal(go(root + 'private'), undefined)
  assert.equal(run('fetch', { url: root, method: 'POST' }), undefined)
})
