export const roles = { design: 'Дизайнер', client: 'Заказчик' }
export const categories = [
  'UX/UI',
  'Брендинг',
  'Веб-дизайн',
  'Графика',
  'Упаковка',
  '3D-дизайн',
  'Другое',
]
export const stages = { talk: 'Обсуждение', active: 'В работе', done: 'Завершено' }
export const key = 'chloe-link.demo.1'
export const other = (r) => (r === 'design' ? 'client' : 'design')
export const activeProfile = (s) => s.people[s.role]
export const need = (r) => (r === 'design' ? 'job' : 'work')
export const time = (t) => new Date(t).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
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
// Browsing never mutates the skip history. A two-card deck only needs one neighbour.
export function deckWindow(items, selected) {
  const i = Math.max(
    0,
    items.findIndex((x) => x.id === selected),
  )
  const n = items.length
  return {
    previous: n > 2 ? items[(i + n - 1) % n] : null,
    current: items[i] ?? null,
    next: n > 1 ? items[(i + 1) % n] : null,
  }
}
export const swipe = (dx, dy, w, elapsed = Infinity) =>
  (Math.abs(dx) < Math.min(90, w * 0.2) &&
    (Math.abs(dx) < 38 || Math.abs(dx) / Math.max(1, elapsed) < 0.54)) ||
  Math.abs(dx) < Math.abs(dy) * 1.25
    ? null
    : dx < 0
      ? 'skip'
      : 'respond'
export function deckGesture(dx, dy, width, time) {
  if (dy < 0 && swipe(dy, dx, width, time) === 'skip') return 'detail'
  return swipe(dx, dy, width, time)
}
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
export const jobCovers = [
  'bloom.webp',
  'mascot.webp',
  'limbo.webp',
  'pace.webp',
  ...Array.from({ length: 6 }, (_, i) => 'work' + (i + 1) + '.webp'),
  'viso-portrait.webp',
]
export const workCovers = [
  'ticket.webp',
  'art-1.webp',
  'brand-1.webp',
  'art-2.webp',
  'brand-2.webp',
  'art-3.webp',
  'brand-3.webp',
  'art-4.webp',
  'brand-4.webp',
  'airwave.webp',
]
const jobSamples = [
  [
    'j9',
    'p7',
    'Bloom Coffee',
    'Брендинг',
    55000,
    14,
    8,
    'Айдентика для кофейни Bloom',
    'Открываем кофейню в центре города. Нужен логотип, дизайн стаканов и упаковки для зерна.',
    'Хотим сохранить характер маленькой районной кофейни. Нравятся простые иллюстрации и крупные буквы, как на примерах. Предложите два варианта знака. После выбора подготовьте макеты для вывески, двух размеров стаканов и пакета кофейных зёрен. Развёртки пришлём, исходники нужны в векторе.',
  ],
  [
    'j6',
    'p6',
    'North Club',
    '3D-дизайн',
    45000,
    10,
    8,
    '3D-маскот для бренда одежды',
    'Нужен пушистый герой зимней коллекции. Три позы и набор стикеров.',
    'Пришлём выкройки пуховика и палитру бренда. Сначала согласуем силуэт и характер. Для сайта нужны три рендера в высоком разрешении, для стикеров пять эмоций на прозрачном фоне.',
  ],
  [
    'j7',
    'p10',
    'Limbo',
    'Упаковка',
    38000,
    7,
    14,
    'Дизайн банок для лимонада',
    'Выпускаем два вкуса Limbo. Нужны яркие банки, которые легко заметить на полке.',
    'Хотим выбрать из двух эскизов. После согласования нужно собрать печатные файлы под развёртку нашей типографии. Логотип уже готов.',
  ],
  [
    'j8',
    'p9',
    'Pace',
    'UX/UI',
    65000,
    14,
    5,
    'Приложение бегового клуба',
    'Нужны шесть экранов для бегунов. Участники будут видеть маршрут, темп и рейтинг клуба.',
    'Ждём кликабельный прототип для iOS в Figma. В него войдут экран старта, карта, сводка, история пробежек, профиль и таблица результатов.',
  ],
  [
    'j0',
    'p6',
    'Студия Volna',
    'UX/UI',
    48000,
    14,
    12,
    'Дизайн музыкального приложения',
    'Собираем плеер для независимых артистов. Нужны экраны подборок, поиска и самого плеера в Figma.',
  ],
  [
    'j1',
    'p7',
    'Buna Coffee',
    'Упаковка',
    32000,
    10,
    7,
    'Упаковка для кофейни Buna',
    'Запускаем линейку кофе в зёрнах. Хотим три узнаваемых пакета для разной обжарки и макеты для печати.',
  ],
  [
    'j2',
    'p8',
    'Бюро Forma',
    'Веб-дизайн',
    70000,
    21,
    5,
    'Сайт архитектурного бюро',
    'Нужен сайт с каталогом домов, планировками и формой заявки. Фотографии и тексты пришлём до старта.',
  ],
  [
    'j3',
    'p9',
    'Pulse',
    'Графика',
    18000,
    5,
    21,
    'Афиши для фестиваля Pulse',
    'Ищем графического дизайнера на серию афиш для трёх сцен. Понадобятся версии для улицы и соцсетей.',
  ],
  [
    'j4',
    'p10',
    'Sola Skin',
    'Упаковка',
    42000,
    15,
    9,
    'Дизайн линейки косметики',
    'Работаем над запуском трёх средств для ухода за кожей. Нужны этикетки, коробки и правила вёрстки.',
  ],
  [
    'j5',
    'p11',
    'Grid Studio',
    'Брендинг',
    65000,
    18,
    16,
    'Айдентика для Grid Studio',
    'Открываем дизайн-студию. В проект входят логотип, визитки, бланки и короткое руководство для команды.',
  ],
  [
    'j10',
    'p10',
    'VISO',
    'Графика',
    48000,
    10,
    4,
    'Постеры для бренда очков VISO',
    'Нужны три постера для запуска летней коллекции. Съёмка готова, ищем дизайнера для работы с типографикой и композицией.',
    'Один постер пойдёт в витрину, два других в соцсети. На первом плане должны остаться очки. Пришлём фотографии, логотип и тексты. Ждём макет А1 для печати и адаптации 4:5 и 9:16. Прикрепите пример работы с модной съёмкой.',
  ],
]
const workSamples = [
  [
    'w8',
    'p0',
    'UX/UI',
    52000,
    14,
    'Билеты на фестиваль Forma',
    'Спроектировала сервис для гостей фестиваля. Билет открывается даже без интернета.',
    'Собрала афишу, выбор мест и оплату в одном сценарии. В день концерта билет автоматически появляется на первом экране.',
  ],
  [
    'w6',
    'p3',
    '3D-дизайн',
    34000,
    9,
    'Персонаж для студии игрушек',
    'Придумал героя для линейки коллекционных фигурок и подготовил рендеры для запуска.',
  ],
  [
    'w7',
    'p4',
    'Упаковка',
    27000,
    8,
    'Упаковка шоколада Moro',
    'Собрала серию обёрток для крафтового шоколада. У каждого вкуса своё цветовое сочетание.',
  ],
  [
    'w2',
    'p2',
    'Веб-дизайн',
    55000,
    14,
    'Магазин керамики Terra',
    'Собрала каталог и карточки посуды для мастерской. На сайте можно выбрать глазурь и размер.',
  ],
  [
    'w5',
    'p5',
    'Брендинг',
    40000,
    10,
    'Айдентика марки Knot',
    'Разработал логотип, типографику и бирки для небольшой марки одежды.',
  ],
  [
    'w3',
    'p3',
    'Графика',
    12000,
    4,
    'Футбольные постеры Ultra',
    'Серия афиш к открытию нового сезона. Подготовил версии для печати и экранов на стадионе.',
  ],
  [
    'w4',
    'p4',
    'Упаковка',
    30000,
    12,
    'Парфюмерная серия Lune',
    'Разработала дизайн флаконов и поставила предметную съёмку для запуска аромата.',
  ],
  [
    'w0',
    'p0',
    '3D-дизайн',
    35000,
    10,
    'Хромированная звезда',
    'Сделала объёмный знак для дизайн-студии. Сохранила узнаваемый силуэт во всех ракурсах.',
  ],
  [
    'w1',
    'p1',
    'Брендинг',
    25000,
    7,
    'Фирменный стиль Trail',
    'Создал знак для клуба походов. Перенёс его на сумки, нашивки и другие вещи для участников.',
  ],
  [
    'w9',
    'p0',
    'Графика',
    32000,
    7,
    'Обложка альбома Airwave',
    'Для электронного релиза соединила портрет музыканта, световые следы и леттеринг.',
    'Сначала набросала название от руки, затем собрала знак в векторе. Подготовила квадратную обложку для стримингов и вертикальный постер для анонса.',
  ],
]
const bio = [
  'Проектирую мобильные приложения и делаю трёхмерную графику для интерфейсов.',
  'Помогаю спортивным брендам с логотипами и мерчем.',
  'Делаю сайты для мастерских, небольших магазинов и архитектурных бюро.',
  'Работаю с персонажами и плакатами. Моделирую в Blender.',
  'Занимаюсь упаковкой и предметной съёмкой. Веду проект до цветопробы.',
  'Разрабатываю фирменные стили для локальных марок.',
  'Продюсер в студии Volna. Веду проекты для артистов и брендов одежды.',
  'Запускаю небольшие кофейни и развиваю собственную обжарку.',
  'Руковожу проектами в архитектурном бюро Forma.',
  'Организую фестиваль Pulse и городские забеги Pace.',
  'Запускаю новые продукты. Сейчас работаю над Limbo и Sola Skin.',
  'Открываю Grid Studio вместе с командой архитекторов.',
]
const catalogVersion = 4
const inEditionFour = (item) => item.id === 'j10' || item.id === 'w9'
function examples() {
  const jobs = jobSamples.map(
    ([id, owner, company, cat, price, days, responses, title, body, brief = ''], i) => ({
      id,
      owner,
      company,
      cat,
      price,
      days,
      responses,
      title,
      body,
      brief,
      kind: 'job',
      cover: jobCovers[i],
      ...(id === 'j9' ? { gallery: ['bloom-sign.webp', 'bloom-bags.webp'] } : {}),
      ...(id === 'j10' ? { gallery: ['viso-product.webp'] } : {}),
    }),
  )
  const works = workSamples.map(([id, owner, cat, price, days, title, body, brief = ''], i) => ({
    id,
    owner,
    cat,
    price,
    days,
    title,
    body,
    brief,
    kind: 'work',
    cover: workCovers[i],
  }))
  const order = ['j10', 'j7', 'j9', 'j3', 'j6', 'j2', 'j4', 'j0', 'j1', 'j5', 'j8']
  return [
    ...jobs.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)),
    ...works.slice(-1),
    ...works.slice(0, -1),
  ]
}
export function restore(saved) {
  if (
    !saved?.people?.design ||
    !saved?.people?.client ||
    !Array.isArray(saved.items) ||
    !Array.isArray(saved.threads)
  )
    return init()
  const role = Object.hasOwn(roles, saved.role) ? saved.role : 'design'
  if (saved.version >= catalogVersion) return { ...saved, role }
  // Preserve old interactions, deleted posts, chat snapshots and personal data.
  const entries = examples()
  const ids = new Set(saved.items.map((item) => item.id))
  const touched = new Set([
    ...saved.threads.map((t) => t.item.id),
    ...saved.people.design.stars,
    ...saved.people.design.skipped,
    ...saved.people.client.stars,
    ...saved.people.client.skipped,
  ])
  const additions = entries.filter(
    (item) =>
      (inEditionFour(item) ||
        (!(saved.version >= 3) && item.id === 'j9') ||
        (!(saved.version >= 2) && /^[jw][678]$/.test(item.id))) &&
      !ids.has(item.id) &&
      !touched.has(item.id),
  )
  const old = saved.items.map((item) =>
    !(saved.version >= 2) && item.kind === 'work' && !touched.has(item.id)
      ? (entries.find((x) => x.id === item.id) ?? item)
      : item,
  )
  const people = { ...saved.people }
  bio.forEach((value, i) => {
    const k = 'p' + i
    if (people[k]) people[k] = { ...people[k], bio: value }
  })
  // Keep the relative order and content of personal work. Do not revive withdrawn examples.
  const all = [...additions, ...old]
  const rank = new Map(entries.map((x, i) => [x.id, i]))
  const sampleOrder = (x) => (inEditionFour(x) ? -2 : (rank.get(x.id) ?? -1))
  return {
    ...saved,
    people,
    role,
    version: catalogVersion,
    items: all.sort((a, b) => sampleOrder(a) - sampleOrder(b)),
  }
}
const id = () =>
  crypto.randomUUID?.() ||
  Array.from(crypto.getRandomValues(new Uint32Array(4)), (x) => x.toString(16)).join('-')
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
      bio: bio[i],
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
  const items = examples()
  const threads = []
  const add = (role, i, title, status, first, answer, mins, unread = false) => {
    const x = items.find((item) => item.id === (role === 'design' ? 'j' : 'w') + i)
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
  return { role: 'design', version: catalogVersion, people, items, threads }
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
      const price = a.price ?? x.price,
        days = a.days ?? x.days
      if (
        !Number.isSafeInteger(price) ||
        price < 1 ||
        price > 99999999 ||
        !Number.isInteger(days) ||
        days < 1 ||
        days > 365
      )
        return s
      const attachment = s.items.find((item) => item.id === a.attachmentId && item.owner === r)
      if (a.attachmentId && !attachment) return s
      if (
        a.image &&
        (attachment || !/^data:image\/(?:png|webp|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(a.image))
      )
        return s
      const msgs = [
        {
          by: r,
          text,
          at: now,
          ...(attachment ? { attachment: { ...attachment } } : {}),
          ...(a.image ? { image: a.image } : {}),
        },
      ]
      if (!local)
        msgs.push({
          by: x.owner,
          text:
            r === 'design'
              ? 'Спасибо за отклик! Когда сможете показать первые эскизы?'
              : 'Спасибо за предложение! У вас есть примеры стиля, который вам нравится?',
          at: now,
        })
      const newThread = {
        id: id(),
        parties: { [r]: r, [other(r)]: x.owner },
        item: { ...x, price, days },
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
