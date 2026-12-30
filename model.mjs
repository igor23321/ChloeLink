export const roles = { design: 'Дизайнер', client: 'Заказчик' }
export const categories = ['UX/UI', 'Брендинг', 'Веб-дизайн', 'Графика', 'Упаковка', 'Другое']
export const stages = { talk: 'Обсуждение', active: 'В работе', done: 'Завершено' }
export const key = 'chloe-link.demo.1'
export const other = (r) => (r === 'design' ? 'client' : 'design')
export const activeProfile = (s) => s.people[s.role]
export const need = (r) => (r === 'design' ? 'job' : 'work')
export const time = (t) =>
  new Date(t).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
export const cash = (n) => Number(n).toLocaleString('ru-RU') + ' ₽'
export const plural = (n, one, two, many) =>
  n % 100 >= 11 && n % 100 <= 14 ? many : n % 10 === 1 ? one : n % 10 > 1 && n % 10 < 5 ? two : many
export const duration = (d) => d + ' ' + plural(+d, 'день', 'дня', 'дней')
export const threadsFor = (s) => s.threads.filter((t) => Object.values(t.parties).includes(s.role))
export const unread = (s, t) => !!t.unreadFor?.includes(s.role)
export const partner = (s, t) => s.people[Object.values(t.parties).find((x) => x !== s.role)]
export const linked = (s, id) => threadsFor(s).find((t) => t.item.id === id)
export const activeItems = (s) => s.items.filter((x) => x.kind === need(s.role) && !linked(s, x.id))
export const available = (s) => activeItems(s).filter((x) => !activeProfile(s).skipped.includes(x.id))
export const swipe = (dx, dy, w) =>
  Math.abs(dx) < Math.min(96, w * 0.2) || Math.abs(dx) < Math.abs(dy) * 1.25
    ? null
    : dx < 0
      ? 'skip'
      : 'respond'
export function filterItems(items, f = {}, people = {}) {
  const q = f.q?.trim().toLowerCase().replaceAll('ё', 'е')
  const found = items.filter(
    (x) =>
      (!f.cat || x.cat === f.cat) &&
      (!f.min || x.price >= +f.min) &&
      (!f.max || x.price <= +f.max) &&
      (!f.days || x.days <= +f.days) &&
      (!q ||
        [x.title, x.body, x.cat, x.company, people[x.owner]?.name]
          .join(' ')
          .toLowerCase()
          .replaceAll('ё', 'е')
          .includes(q)),
  )
  if (f.sort === 'high') found.sort((a, b) => b.price - a.price)
  if (f.sort === 'low') found.sort((a, b) => a.price - b.price)
  if (f.sort === 'fast') found.sort((a, b) => a.days - b.days)
  return found
}
const samples = [
  [
    'Студия Volna',
    'Дизайн музыкального приложения',
    'Собираем плеер для независимых артистов. Нужны экраны подборок, поиска и самого плеера в Figma.',
    'Музыкальный плеер Volna',
    'Собрала мобильный плеер и библиотеку треков. Особенно люблю проекты, где важны жесты и звук.',
    48000,
    14,
    35000,
    10,
    0,
  ],
  [
    'Buna Coffee',
    'Упаковка для кофейни Buna',
    'Запускаем линейку кофе в зёрнах. Хотим три узнаваемых пакета для разной обжарки и макеты для печати.',
    'Упаковка для Buna Coffee',
    'Разработал логотип и упаковку для обжарщиков. Помогу довести идею от эскиза до первой партии.',
    32000,
    10,
    25000,
    7,
    4,
  ],
  [
    'Бюро Forma',
    'Сайт архитектурного бюро',
    'Нужен сайт с каталогом домов, планировками и формой заявки. Фотографии и тексты пришлём до старта.',
    'Сайт бюро Forma',
    'Проектирую сайты для архитекторов и предметных дизайнеров. В этом проекте собрала каталог и страницы домов.',
    70000,
    21,
    55000,
    14,
    2,
  ],
  [
    'Pulse',
    'Афиши для фестиваля Pulse',
    'Ищем графического дизайнера на серию афиш для трёх сцен. Понадобятся версии для улицы и соцсетей.',
    'Афиши для фестиваля Pulse',
    'Придумал визуальный язык музыкального фестиваля. Работаю с типографикой, афишами и графикой для сцены.',
    18000,
    5,
    12000,
    4,
    3,
  ],
  [
    'Sola Skin',
    'Дизайн линейки косметики',
    'Работаем над запуском трёх средств для ухода за кожей. Нужны этикетки, коробки и правила вёрстки.',
    'Упаковка для Sola Skin',
    'Рисую упаковку и собираю визуальные системы для косметических брендов. Веду проект до цветопробы.',
    42000,
    15,
    30000,
    12,
    4,
  ],
  [
    'Grid Studio',
    'Айдентика для Grid Studio',
    'Открываем дизайн-студию. В проект входят логотип, визитки, бланки и короткое руководство для команды.',
    'Айдентика Grid Studio',
    'Собрал айдентику из модульного знака и контрастной палитры. Занимаюсь логотипами и фирменным стилем.',
    65000,
    18,
    40000,
    10,
    1,
  ],
]
const id = () => crypto.randomUUID()
export function init() {
  const people = {}
  const names = [
    'Алиса Громова',
    'Кирилл Орлов',
    'Маша Новикова',
    'Антон Левин',
    'Дарья Соколова',
    'Матвей Котов',
    'Софья Миронова',
    'Илья Чернов',
    'Елена Белова',
    'Павел Юдин',
    'Полина Ким',
    'Роман Фомин',
  ]
  names.forEach((name, i) => {
    people['p' + i] = {
      name,
      avatar: 'face' + (i + 1) + '.webp',
      rating: [4.9, 5, 4.8, 4.9, 5, 4.9][i % 6],
      bio: i < 6 ? samples[i][4] : samples[i - 6][0],
    }
  })
  const base = { stars: [], skipped: [], reviews: [], notify: true, rating: 5 }
  people.design = {
    ...base,
    name: 'Сергей Мальцев',
    bio: 'Графический и продуктовый дизайнер. Делаю интерфейсы, сайты и айдентику.',
    avatar: 'designer.webp',
    earnings: 56000,
    reviews: [
      {
        author: 'p8',
        text: 'Сергей собрал прототип за неделю. Разработчики получили аккуратный макет и все состояния.',
        rating: 5,
      },
    ],
  }
  people.client = {
    ...base,
    name: 'Анна Волкова',
    bio: 'Продюсер в студии «Точка». Работаю с брендами и цифровыми продуктами.',
    avatar: 'client.webp',
    earnings: 42000,
    reviews: [
      {
        author: 'p2',
        text: 'Сразу договорились о сроках, на вопросы Анна отвечала в тот же день.',
        rating: 5,
      },
    ],
  }
  const items = []
  samples.forEach(([company, title, body, work, bio, price, days, rate, period, cat], i) => {
    const cover = 'work' + (i + 1) + '.webp'
    items.push({
      id: 'j' + i,
      kind: 'job',
      owner: 'p' + (6 + i),
      company,
      title,
      body,
      price,
      days,
      cat: categories[cat],
      cover,
      responses: [12, 7, 5, 21, 9, 16][i],
    })
    items.push({
      id: 'w' + i,
      kind: 'work',
      owner: 'p' + i,
      title: work,
      body: bio,
      price: rate,
      days: period,
      cat: categories[cat],
      cover,
    })
  })
  const threads = []
  const add = (role, i, title, status, first, answer, mins, unread = false) => {
    const x = items[i * 2 + (role === 'design' ? 0 : 1)]
    const stamp = Date.now() - mins * 60000
    threads.push({
      id: 's' + threads.length,
      parties: { [role]: role, [other(role)]: x.owner },
      item: { ...x, id: 'past' + threads.length, title },
      status,
      messages: [
        { by: role, text: first, at: stamp - 80000 },
        { by: x.owner, text: answer, at: stamp },
      ],
      unreadFor: unread ? [role] : [],
      updated: stamp,
    })
  }
  add(
    'design',
    2,
    'Каталог интерьеров',
    'talk',
    'Здравствуйте! Пришлёте референсы для каталога?',
    'Привет! Да, подборку уже собрали. Когда удобно обсудить макеты?',
    9,
    true,
  )
  add(
    'design',
    1,
    'Меню для кофейни',
    'active',
    'Утвердим сначала обложку?',
    'Да, давайте начнём с неё. Фотографии уже готовы.',
    55,
  )
  add(
    'design',
    5,
    'Визитки для студии',
    'done',
    'Финальные макеты готовы к печати.',
    'Спасибо! Типография всё приняла.',
    1800,
  )
  add(
    'client',
    0,
    'Прототип личного кабинета',
    'talk',
    'Алиса, возьмётесь за мобильную версию?',
    'Привет! Да, могу начать в среду. Сколько экранов планируете?',
    6,
    true,
  )
  add(
    'client',
    3,
    'Афиша для выставки',
    'active',
    'Как продвигается афиша?',
    'Сегодня покажу две версии. Уже подобрал шрифт.',
    70,
  )
  add(
    'client',
    4,
    'Этикетки для свечей',
    'done',
    'Утвердили последний вариант, спасибо!',
    'Рада, что получилось. Удачного запуска!',
    1900,
  )
  return { role: null, people, items, threads }
}
function moveFirst(state, t) {
  return { ...state, threads: [t, ...state.threads.filter((y) => y.id !== t.id)] }
}
function archive(state, id) {
  return {
    ...state,
    items: state.items.filter((x) => x.id !== id),
    people: {
      ...state.people,
      ...Object.fromEntries(
        ['design', 'client'].map((r) => {
          const p = state.people[r]
          return [
            r,
            {
              ...p,
              stars: p.stars.filter((a) => a !== id),
              skipped: p.skipped.filter((a) => a !== id),
            },
          ]
        }),
      ),
    },
  }
}
export function reduce(s, a) {
  if (a.type === 'role') return Object.hasOwn(roles, a.role) ? { ...s, role: a.role } : s
  if (a.type === 'reset') return init()
  const r = s.role,
    p = activeProfile(s)
  if (!p) return s
  const update = (patch) => ({ ...s, people: { ...s.people, [r]: { ...p, ...patch } } })
  const x = s.items.find((x) => x.id === a.id)
  const t = threadsFor(s).find((t) => t.id === a.id)
  const text = a.text?.trim(),
    now = Date.now()
  switch (a.type) {
    case 'profile':
      return update(a.patch)
    case 'star':
      return x
        ? update({
            stars: p.stars.includes(a.id) ? p.stars.filter((v) => v !== a.id) : [a.id, ...p.stars],
          })
        : s
    case 'skip':
      return x ? update({ skipped: [...new Set([...p.skipped, a.id])] }) : s
    case 'undo':
      return update({ skipped: a.id ? p.skipped.filter((k) => k !== a.id) : p.skipped.slice(0, -1) })
    case 'restart':
      return update({ skipped: [] })
    case 'publish': {
      const i = a.item
      if (!i.title.trim() || !i.body.trim() || i.price < 1 || i.days < 1 || !i.cover) return s
      const old = s.items.find((v) => v.id === i.id)
      if (i.id && old?.owner !== r) return s
      const fresh = {
        ...i,
        id: i.id || id(),
        owner: r,
        kind: need(other(r)),
        responses: old?.responses || 0,
      }
      return { ...s, items: [fresh, ...s.items.filter((y) => y.id !== fresh.id)] }
    }
    case 'remove':
      return x?.owner === r ? archive(s, a.id) : s
    case 'respond': {
      if (!text || !x || x.kind !== need(r) || linked(s, x.id) || x.owner === r) return s
      const local = x.owner === other(r)
      const msgs = [{ by: r, text, at: now }]
      if (!local)
        msgs.push({
          by: x.owner,
          text:
            r === 'design'
              ? 'Привет! Спасибо за отклик. Когда сможете начать и как вам удобнее обсудить детали?'
              : 'Привет! Спасибо за предложение. Расскажите, что нужно сделать и в какие сроки?',
          at: now,
        })
      const newThread = {
        id: id(),
        parties: { [r]: r, [other(r)]: x.owner },
        item: { ...x },
        status: 'talk',
        messages: msgs,
        unreadFor: local ? [x.owner] : [],
        updated: now,
      }
      return moveFirst(
        {
          ...s,
          items: s.items.map((y) => (y.id === x.id ? { ...y, responses: (y.responses || 0) + 1 } : y)),
        },
        newThread,
      )
    }
  }
  if (!t) return s
  const peers = Object.values(t.parties).filter((z) => z !== r && roles[z])
  if (a.type === 'read')
    return {
      ...s,
      threads: s.threads.map((v) =>
        v === t ? { ...t, unreadFor: t.unreadFor.filter((y) => y !== r) } : v,
      ),
    }
  if (a.type === 'send' && text)
    return moveFirst(s, {
      ...t,
      messages: [...t.messages, { by: r, text, at: now }],
      unreadFor: peers,
      updated: now,
    })
  if (a.type === 'advance' && t.status !== 'done') {
    if (t.status === 'talk' && peers.length && r !== t.item.owner) return s
    const done = t.status === 'active'
    const thread = {
      ...t,
      updated: now,
      status: done ? 'done' : 'active',
      messages: [
        ...t.messages,
        { by: 'system', text: done ? 'Задача завершена' : 'Проект в работе', at: now },
      ],
      unreadFor: peers,
    }
    let next = moveFirst(s, thread)
    if (t.item.kind === 'job') next = archive(next, t.item.id)
    if (done) {
      const people = { ...next.people }
      for (const z of Object.values(t.parties))
        if (roles[z]) people[z] = { ...people[z], earnings: people[z].earnings + t.item.price }
      next.people = people
    }
    return next
  }
  if (a.type === 'review' && t.status === 'done' && text && !t.ratings?.[r]) {
    const entry = { author: r, text, rating: a.stars }
    const state = moveFirst(s, { ...t, ratings: { ...t.ratings, [r]: entry } })
    if (peers.length) {
      const person = s.people[peers[0]],
        reviews = [entry, ...person.reviews]
      return {
        ...state,
        people: {
          ...s.people,
          [peers[0]]: {
            ...person,
            reviews,
            rating: reviews.reduce((a, j) => a + j.rating, 0) / reviews.length,
          },
        },
      }
    }
    return state
  }
  return s
}
