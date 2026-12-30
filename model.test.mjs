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
