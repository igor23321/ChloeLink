import test from 'node:test'
import assert from 'node:assert/strict'
import {
  init,
  reduce,
  available,
  filterItems,
  threadsFor,
  unread,
  swipe,
  activeProfile,
} from './model.mjs'
const act = (s, type, params = {}) => reduce(s, { type, ...params })
const role = (s, r) => act(s, 'role', { role: r })
const newItem = {
  title: 'Приложение для школы',
  body: 'Нужен новый интерфейс для тренировки слуха',
  cat: 'UX/UI',
  price: 30000,
  days: 12,
  cover: 'work1.webp',
}
test('two directions, separate favorites, reversible skips', () => {
  const d = role(init(), 'design'),
    id = available(d)[0].id
  assert.ok(available(d).length >= 6)
  assert.ok(available(d).every((x) => x.kind === 'job'))
  const f = act(d, 'star', { id }),
    n = act(f, 'skip', { id })
  assert.notEqual(available(n)[0].id, id)
  assert.deepEqual(activeProfile(n).stars, [id])
  const b = role(n, 'client')
  assert.ok(available(b).every((x) => x.kind === 'work'))
  assert.deepEqual(activeProfile(b).stars, [])
  assert.equal(available(act(role(b, 'design'), 'undo'))[0].id, id)
  assert.deepEqual(activeProfile(d).stars, [])
})
test('new order → response → seen by client → accept → chat → done', () => {
  let s = act(role(init(), 'client'), 'publish', { item: newItem })
  const id = s.items[0].id
  assert.equal(s.items[0].kind, 'job')
  assert.equal(act(s, 'respond', { id, text: 'ошибка' }).threads.length, s.threads.length)
  s = role(s, 'design')
  assert.equal(available(s)[0].id, id)
  s = act(s, 'respond', { id, text: 'Привет! Готов взяться.' })
  const thread = threadsFor(s)[0]
  assert.equal(thread.item.id, id)
  assert.equal(thread.status, 'talk')
  assert.equal(thread.messages.length, 1)
  assert.equal(
    available(s).some((x) => x.id === id),
    false,
  )
  assert.equal(act(s, 'respond', { id, text: 'тест' }).threads.length, s.threads.length)
  assert.equal(act(s, 'advance', { id: thread.id }).threads[0].status, 'talk')
  s = role(s, 'client')
  assert.ok(unread(s, threadsFor(s)[0]))
  s = act(s, 'read', { id: thread.id })
  assert.equal(unread(s, threadsFor(s)[0]), false)
  s = act(s, 'advance', { id: thread.id })
  assert.equal(threadsFor(s)[0].status, 'active')
  s = act(s, 'send', { id: thread.id, text: 'Договорились' })
  s = role(s, 'design')
  assert.equal(threadsFor(s)[0].messages.at(-1).text, 'Договорились')
  s = act(s, 'advance', { id: thread.id })
  assert.equal(threadsFor(s)[0].status, 'done')
  assert.equal(
    s.items.some((x) => x.id === id),
    false,
  )
})
test('portfolio, editing, search by budget and category, closed listing, contacts persist', () => {
  let s = act(role(init(), 'design'), 'publish', { item: newItem }),
    id = s.items[0].id
  assert.equal(s.items[0].kind, 'work')
  s = act(s, 'publish', { item: { ...newItem, id, price: 51000 } })
  assert.equal(s.items[0].price, 51000)
  s = role(s, 'client')
  assert.equal(filterItems(available(s), { q: 'ШКОл', cat: 'UX/UI', min: 51000 })[0].id, id)
  assert.equal(filterItems(available(s), { q: 'ШКОл', max: 50000 }).length, 0)
  assert.equal(act(s, 'remove', { id }).items[0].id, id)
  s = act(s, 'respond', { id, text: 'Интересуют сроки' })
  s = act(role(s, 'design'), 'remove', { id })
  assert.equal(
    s.items.some((x) => x.id === id),
    false,
  )
  assert.equal(threadsFor(s)[0].item.title, newItem.title)
})
test('blank messages prevented, two-way stored demo, no duplicates', () => {
  let s = role(init(), 'design'),
    id = available(s)[0].id
  assert.equal(act(s, 'respond', { id, text: '   ' }).threads.length, s.threads.length)
  s = act(s, 'respond', { id, text: 'Привет' })
  assert.equal(threadsFor(s)[0].messages.length, 2)
  const t = threadsFor(s)[0]
  assert.equal(act(s, 'send', { id: t.id, text: '  ' }).threads[0].messages.length, 2)
  assert.deepEqual(threadsFor(JSON.parse(JSON.stringify(s))), threadsFor(s))
})
test('no accidental action from vertical scrolling or tap', () => {
  assert.equal(swipe(100, 20, 360), 'respond')
  assert.equal(swipe(-91, 10, 360), 'skip')
  assert.equal(swipe(-100, 190, 360), null)
  assert.equal(swipe(28, 1, 400), null)
})
test('a participant can only leave one review after the job is completed', () => {
  let s = act(role(init(), 'client'), 'publish', { item: newItem })
  s = act(role(s, 'design'), 'respond', { id: s.items[0].id, text: 'Здравствуйте' })
  s = role(s, 'client')
  const id = threadsFor(s)[0].id
  const rating = { id, stars: 4, text: 'Договорились сразу' }
  assert.equal(act(s, 'review', rating).people.design.reviews.length, 1)
  s = act(act(s, 'advance', { id }), 'advance', { id })
  assert.equal(s.people.design.earnings, 86000)
  s = act(s, 'review', rating)
  assert.equal(s.people.design.rating, 4.5)
  assert.equal(act(s, 'review', rating).people.design.reviews.length, 2)
})
test('new projects, reviews and avatars belong to this particular demo profile', () => {
  const s = role(init(), 'design')
  assert.equal(new Set(Object.values(s.people).map((p) => p.avatar)).size, Object.keys(s.people).length)
})
test('undo under a category filter leaves unrelated swipes in place', () => {
  let s = role(init(), 'design')
  s = act(act(s, 'skip', { id: 'j0' }), 'skip', { id: 'j1' })
  s = act(s, 'undo', { id: 'j0' })
  assert.deepEqual(activeProfile(s).skipped, ['j1'])
})
test('a company name is searchable even when not in the project title', () => {
  const s = role(init(), 'design')
  assert.equal(filterItems(available(s), { q: 'forma' }, s.people)[0]?.id, 'j2')
})

test('first visit opens a swipeable brief and switching roles offers work', () => {
  const s = init()
  assert.equal(s.role, 'design')
  assert.equal(available(s)[0].cover, 'viso-portrait.webp')
  assert.equal(available(role(s, 'client'))[0].cover, 'airwave.webp')
  assert.equal(available(s).length, 11)
})

test('old saves keep conversations, posts and favorites when new briefs are added once', async () => {
  const { restore } = await import('./model.mjs')
  let old = act(role(init(), 'client'), 'publish', { item: newItem })
  const post = old.items[0].id
  old = act(role(old, 'design'), 'star', { id: 'j0' })
  old = act(old, 'skip', { id: 'j1' })
  old = act(old, 'respond', { id: 'j2', text: 'Сроки подходят.' })
  old.items = old.items.filter((x) => x.id === post || /^[jw][0-5]$/.test(x.id))
  delete old.version
  const fresh = restore(JSON.parse(JSON.stringify(old)))
  assert.deepEqual(fresh.threads, old.threads)
  assert.deepEqual(fresh.people.design.stars, ['j0'])
  assert.deepEqual(fresh.people.design.skipped, ['j1'])
  assert.ok(fresh.items.find((x) => x.id === post))
  assert.equal(available(fresh)[0].cover, 'viso-portrait.webp')
  assert.equal(fresh.items.length, 22)
  assert.deepEqual(restore(fresh), fresh)
  assert.equal(restore({ ...old, role: null }).role, 'design')
  const withdrawn = act(role(fresh, 'client'), 'remove', { id: post })
  assert.equal(restore(withdrawn).items.length, 21)
})

test('fast flicks work but vertical scrolling and short clicks do not take a job', () => {
  assert.equal(swipe(53, 5, 390, 82), 'respond')
  assert.equal(swipe(-49, 3, 390, 80), 'skip')
  assert.equal(swipe(53, 5, 390, 520), null)
  assert.equal(swipe(45, 76, 390, 50), null)
  assert.equal(swipe(20, 0, 390, 17), null)
})
test('the two decks use independent example projects and images', () => {
  const { items } = init()
  assert.equal(new Set(items.map((x) => x.cover)).size, items.length)
  assert.ok(items.every((item) => item.body.trim() && item.cat && item.title && item.days > 0))
})
test('all bundled projects and profile pictures resolve to files in the release', async () => {
  const { stat } = await import('node:fs/promises')
  const s = init()
  const images = [...s.items.map((x) => x.cover), ...Object.values(s.people).map((p) => p.avatar)]
  for (const image of images) {
    assert.ok((await stat(new URL(image, import.meta.url))).size > 1200)
  }
})
test('restoring an older local demo does not replace a favorited work or re-open an accepted job', async () => {
  const { restore } = await import('./model.mjs')
  const s = init()
  s.items = s.items.filter((x) => /^[jw][0-5]$/.test(x.id) && x.id !== 'j1')
  delete s.version
  const favorite = s.items.find((x) => x.id === 'w0')
  favorite.title = 'Обложка из прошлой версии'
  s.people.client.stars = ['w0']
  const restored = restore(s)
  assert.equal(restored.items.find((x) => x.id === 'w0').title, favorite.title)
  assert.ok(!restored.items.find((x) => x.id === 'j1'))
})

test('existing demos get the new brief once and keep their own history', async () => {
  const { restore } = await import('./model.mjs')
  const old = act(init(), 'skip', { id: 'j6' })
  old.version = 2
  old.items = old.items.filter((x) => !['j10', 'j9', 'w9', 'j1'].includes(x.id))
  const next = restore(old)
  assert.equal(available(next)[0].id, 'j10')
  assert.equal(next.items.find((x) => x.id === 'j9').gallery.length, 2)
  assert.equal(next.items.filter((x) => x.id === 'j9').length, 1)
  assert.deepEqual(next.people.design.skipped, ['j6'])
  assert.equal(
    next.items.some((x) => x.id === 'j1'),
    false,
  )
  assert.deepEqual(restore(next), next)
})
test('offer stores the proposed terms and a snapshot of a portfolio piece, without altering public terms', () => {
  let s = act(init(), 'publish', { item: newItem })
  const sampleId = s.items[0].id
  const job = available(s)[0]
  s = act(s, 'respond', { id: job.id, text: 'Сделаю', price: 56789, days: 12, attachmentId: sampleId })
  const t = threadsFor(s)[0]
  assert.equal(t.item.price, 56789)
  assert.equal(t.item.days, 12)
  assert.equal(s.items.find((x) => x.id === job.id).price, job.price)
  assert.equal(t.messages[0].attachment.id, sampleId)
  assert.equal(act(s, 'remove', { id: sampleId }).threads[0].messages[0].attachment.title, newItem.title)
})
test('invalid custom terms and unrelated attachments do not create an offer', () => {
  const state = init(),
    job = available(state)[0]
  for (const o of [{ price: -1 }, { days: 366 }, { price: NaN }, { days: 1.5 }, { attachmentId: 'w0' }]) {
    assert.equal(act(state, 'respond', { id: job.id, text: 'Тест', ...o }), state)
  }
})
test('project acceptance and closing use the agreed amount on both sides', () => {
  let s = act(role(init(), 'client'), 'publish', { item: newItem })
  const jobId = s.items[0].id
  s = act(role(s, 'design'), 'respond', { id: jobId, text: 'Готов', price: 40000, days: 9 })
  const id = threadsFor(s)[0].id
  s = act(role(s, 'client'), 'advance', { id })
  s = act(s, 'advance', { id })
  assert.equal(s.people.design.earnings, 96000)
  assert.equal(s.people.client.earnings, 82000)
  assert.equal(s.threads[0].item.days, 9)
})
test('a designer may attach a local example directly, but not a remote tracker', () => {
  const s = init(),
    job = available(s)[0]
  const example = 'data:image/webp;base64,UkZJRg=='
  const withImage = act(s, 'respond', { id: job.id, text: 'Вот мой пример.', image: example })
  assert.equal(withImage.threads[0].messages[0].image, example)
  assert.equal(act(s, 'respond', { id: job.id, text: 'Тест.', image: 'https://example.com/p.png' }), s)
})
test('additional gallery photos are available as files at every published path', async () => {
  const { stat } = await import('node:fs/promises')
  for (const pic of init().items.flatMap((item) => item.gallery || [])) {
    assert.ok((await stat(new URL(pic, import.meta.url))).size > 1000)
  }
})

test('version 3 upgrade keeps existing skips, conversations and saved cards, introduces new briefs once', async () => {
  const { restore } = await import('./model.mjs')
  const s = init()
  s.items = s.items.filter((x) => !['j10', 'w9', 'j3'].includes(x.id))
  s.people.design.stars = ['j7']
  s.people.design.skipped = ['j6']
  s.version = 3
  const demo = restore(s)
  assert.equal(available(demo)[0].id, 'j10')
  assert.equal(available(role(demo, 'client'))[0].id, 'w9')
  assert.deepEqual(demo.threads, s.threads)
  assert.deepEqual(demo.people.design, s.people.design)
  assert.equal(
    available(demo).some((x) => x.id === 'j3' || x.id === 'j6'),
    false,
  )
  assert.equal(restore(demo).items.filter((x) => x.id === 'w9').length, 1)
  assert.equal(restore(demo).items.filter((x) => x.id === 'j10').length, 1)
})

test('browsing wraps, selection survives filtering and skip advances to adjacent item', async () => {
  const { deckWindow } = await import('./model.mjs')
  const cards = available(init())
  const state = deckWindow(cards, cards[1].id)
  assert.equal(state.previous, cards[0])
  assert.equal(state.current, cards[1])
  assert.equal(state.next, cards[2])
  assert.equal(deckWindow(cards, cards.at(-1).id).next, cards[0])
  assert.equal(deckWindow(cards, null).previous, cards.at(-1))
  assert.equal(deckWindow(cards.slice(2), cards[1].id).current, state.next)
  assert.equal(
    deckWindow(
      cards.filter((x) => x !== state.current),
      state.next.id,
    ).current,
    state.next,
  )
})
test('few remaining cards never repeat a side. Empty collections are valid', async () => {
  const { deckWindow } = await import('./model.mjs')
  const [a, b] = available(init())
  assert.deepEqual(deckWindow([]), { previous: null, current: null, next: null })
  assert.deepEqual(deckWindow([a]), { previous: null, current: a, next: null })
  assert.deepEqual(deckWindow([a, b], b.id), { previous: null, current: b, next: a })
})
test('a deliberate upward gesture opens details independently of horizontal decisions', async () => {
  const { deckGesture } = await import('./model.mjs')
  for (const [x, y, t, goal] of [
    [4, -98, 600, 'detail'],
    [-6, -55, 90, 'detail'],
    [0, -34, 50, null],
    [0, 190, 180, null],
    [81, -81, 110, null],
    [-101, -8, 300, 'skip'],
    [105, 12, 100, 'respond'],
  ])
    assert.equal(deckGesture(x, y, 390, t), goal)
})
