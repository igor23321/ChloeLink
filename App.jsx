import React, { createContext, useContext, useState, useRef, useEffect, useLayoutEffect } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowsLeftRight,
  ArrowUUpLeft,
  UserCircle,
  Cards,
  PaperPlaneTilt,
  BookmarkSimple,
  SlidersHorizontal,
  Briefcase,
  Cursor,
  ChatsCircle,
  UploadSimple,
  ArrowUpRight,
  Question,
  ArrowLeft,
  X,
  Star,
  Clock,
  Link,
  Copy,
  PencilSimple,
  CaretRight,
  Bell,
  Plus,
  MagnifyingGlass,
  Check,
  Trash,
  Rows,
  ArrowsClockwise,
  PenNib,
  ImageSquare,
  HandSwipeRight,
  HandSwipeLeft,
  ArrowsOutSimple,
  CheckCircle,
  ArrowCounterClockwise,
} from '@phosphor-icons/react'
import {
  init,
  reduce,
  filterItems,
  threadsFor,
  unread,
  swipe,
  activeProfile,
  linked,
  key,
  other,
  need,
  roles,
  stages,
  partner,
  categories,
  plural,
  duration,
  cash,
  time,
} from './model.mjs'
import './styles.css'
const Context = createContext(null)
const useApp = () => useContext(Context)
const cx = (...args) => args.filter(Boolean).join(' ')
const labels = {
  discover: 'Подбор',
  feed: 'Лента',
  saved: 'Избранное',
  inbox: 'Чаты',
  profile: 'Профиль',
  posts: 'Мои публикации',
  thread: 'Чат',
  start: 'Дизайнеры и заказчики',
}
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(key))
    if (s?.people?.design && s?.items && s.threads) return s
  } catch {}
  return init()
}
const path = () => location.hash.slice(1).split('/')
function IconButton({ title, children, className, ...props }) {
  return (
    <button type="button" className={cx('icon', className)} aria-label={title} title={title} {...props}>
      {children}
    </button>
  )
}
function Brand() {
  const { go } = useApp()
  return (
    <button className="brand" onClick={() => go('start')} aria-label="Chloe Link, выбор роли">
      <Link weight="bold" />
      Chloe Link
    </button>
  )
}
function Face({ user, size = 42 }) {
  return <img alt="" className="face" draggable={false} src={user.avatar} width={size} height={size} />
}
function Person({ user, caption, rating = true, size, children }) {
  return (
    <div className="person">
      <Face user={user} size={size} />
      <div className="who">
        <b>{user.name}</b>
        {caption && <small>{caption}</small>}
      </div>
      {rating && (
        <span className="stars">
          <Star size={15} weight="fill" />
          {user.rating.toFixed(1)}
        </span>
      )}
      {children}
    </div>
  )
}
function Blank({ icon: Pic = Cards, title, body, children }) {
  return (
    <div className="blank">
      <Pic size={46} weight="duotone" />
      <h2>{title}</h2>
      <p>{body}</p>
      {children}
    </div>
  )
}
function Back({ to, children }) {
  const { go } = useApp()
  return (
    <button className="back" onClick={() => go(to)}>
      <ArrowLeft size={20} />
      {children}
    </button>
  )
}
function Intro() {
  const { show, choose } = useApp()
  return (
    <main className="intro">
      <header className="start-top">
        <Brand />
        <button onClick={() => show('help')} className="help" aria-label="Как это работает">
          <Question />
          <span>Как это работает</span>
        </button>
      </header>
      <div className="intro-body">
        <div className="visual">
          <img src="./links.webp" alt="" className="links" fetchPriority="high" draggable="false" />
          <div className="cursors" aria-hidden="true">
            <span className="tag design">
              <Cursor weight="fill" />
              <span>Дизайнер</span>
            </span>
            <span className="tag client">
              <Cursor weight="fill" />
              <span>Заказчик</span>
            </span>
          </div>
        </div>
        <div className="start-copy">
          <h1>
            Найди свою
            <br />
            пару <em>в дизайне</em>
          </h1>
          <p>
            Листай проекты и портфолио, знакомься
            <br className="wide-break" /> и работай вместе.
          </p>
          <div className="role-buttons">
            <button className="primary" onClick={() => choose('design')}>
              <PenNib weight="fill" />Я дизайнер
            </button>
            <button className="secondary" onClick={() => choose('client')}>
              <Briefcase weight="bold" />Я заказчик
            </button>
          </div>
          <small>Роль можно сменить в профиле</small>
        </div>
      </div>
    </main>
  )
}
function Navigation() {
  const { s, p, page, go, show, designer } = useApp()
  const n = threadsFor(s).filter((t) => unread(s, t)).length
  const tab = (v, Icon, mobile = false) => (
    <button
      onClick={() => go(v)}
      className={cx('tab', mobile && 'mob')}
      aria-current={
        page === v || (page === 'thread' && v === 'inbox') || (page === 'posts' && v === 'profile')
          ? 'page'
          : undefined
      }
    >
      <span>
        <Icon weight={page === v ? 'fill' : 'regular'} />
        {v === 'inbox' && !!n && p.notify && <i aria-label={'Непрочитанных ' + n} />}
      </span>
      {labels[v]}
    </button>
  )
  return (
    <>
      <header className="top">
        <div className="top-in">
          <Brand />
          <nav className="navigation" aria-label="Разделы">
            {tab('discover', Cards)}
            {tab('feed', Rows)}
            <button
              className="mobile-add mob"
              aria-label={designer ? 'Добавить работу' : 'Разместить заказ'}
              onClick={() => show('publish')}
            >
              <Plus weight="bold" />
            </button>
            {tab('inbox', ChatsCircle)}
            {tab('profile', UserCircle, true)}
          </nav>
          <div className="top-end">
            <button className="primary add desk" onClick={() => show('publish')}>
              <Plus weight="bold" />
              {designer ? 'Добавить работу' : 'Разместить заказ'}
            </button>
            <button className="profile-link" onClick={() => go('profile')} aria-label="Открыть профиль">
              <Face user={p} />
              <span>
                <b>{p.name.split(' ')[0]}</b>
                <small>{roles[s.role]}</small>
              </span>
            </button>
            <IconButton title="Выбор роли" className="mob role-mini" onClick={() => show('roles')}>
              <ArrowsLeftRight size={18} />
              {roles[s.role]}
            </IconButton>
          </div>
        </div>
      </header>
    </>
  )
}
function Save({ x }) {
  const { p, send, toast } = useApp(),
    on = p.stars.includes(x.id)
  return (
    <IconButton
      title={on ? 'Убрать из избранного' : 'В избранное'}
      aria-pressed={on}
      className={cx('save', on && 'on')}
      onClick={() => {
        send({ type: 'star', id: x.id })
        toast(on ? 'Убрано из избранного' : 'Добавлено в избранное')
      }}
    >
      <BookmarkSimple weight={on ? 'fill' : 'regular'} />
    </IconButton>
  )
}
function Heading({ title, children }) {
  return (
    <div className="heading">
      <h1>{title}</h1>
      <div className="hd-actions">{children}</div>
    </div>
  )
}
function Tools() {
  const { go, filters, show, page } = useApp()
  return (
    <>
      {page !== 'saved' && (
        <IconButton title="Избранное" onClick={() => go('saved')}>
          <BookmarkSimple />
        </IconButton>
      )}
      <IconButton
        title="Фильтры"
        className={cx('filter', Object.values(filters).some(Boolean) && 'active')}
        onClick={() => show('filters')}
      >
        <SlidersHorizontal />
        <span>Фильтры</span>
      </IconButton>
    </>
  )
}
function Costs({ x }) {
  return (
    <div className="costs">
      <strong>
        {x.kind === 'work' ? 'от ' : ''}
        {cash(x.price)}
      </strong>
      <span>
        <Clock size={17} />
        {duration(x.days)}
      </span>
    </div>
  )
}
function InfoBlock({ x, full = false }) {
  const { s } = useApp(),
    user = s.people[x.owner],
    job = x.kind === 'job'
  return (
    <>
      <Person user={user} caption={job ? x.company || 'Заказчик' : 'Дизайнер · ' + x.cat} />
      <div className="about">
        <h2>{x.title}</h2>
        <p>{x.body}</p>
        {full && !job && user.bio !== x.body && <p>{user.bio}</p>}
      </div>
      <Costs x={x} />
    </>
  )
}
function ResponseButton({ x }) {
  const { show, go, s } = useApp(),
    t = linked(s, x.id)
  if (t)
    return (
      <button className="primary" onClick={() => go('thread/' + t.id)}>
        <ChatsCircle />В чат
      </button>
    )
  if (s.role === x.owner)
    return (
      <button className="primary" onClick={() => show('publish', x)}>
        <PencilSimple />
        Изменить
      </button>
    )
  return (
    <button className="primary" onClick={() => show('respond', x)}>
      <PaperPlaneTilt weight="fill" />
      {x.kind === 'job' ? 'Откликнуться' : 'Предложить проект'}
    </button>
  )
}
function SwipeCard({ x, total, index, undo }) {
  const { send, show, modal, designer } = useApp(),
    card = useRef(null),
    start = useRef(),
    locked = useRef(false),
    timer = useRef()
  const [drag, setDrag] = useState(0),
    [leaving, leave] = useState(false)
  const act = (dir) => {
    if (locked.current) return
    if (dir === 'respond') {
      setDrag(0)
      show('respond', x)
      return
    }
    locked.current = true
    leave(true)
    timer.current = setTimeout(
      () => send({ type: 'skip', id: x.id }),
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220,
    )
  }
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    if (modal) return
    const on = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.repeat || e.target.matches('input,textarea,select'))
        return
      if (e.key === 'ArrowRight') act('respond')
      if (e.key === 'ArrowLeft') act('skip')
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  })
  const down = (e) => {
    if (!e.isPrimary || e.button !== 0 || e.target.closest('button')) return
    start.current = [e.clientX, e.clientY]
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e) => {
    if (!start.current || !e.isPrimary) return
    const [a, b] = start.current
    if (Math.abs(e.clientX - a) > Math.abs(e.clientY - b)) setDrag(e.clientX - a)
  }
  const up = (e) => {
    if (!start.current || !e.isPrimary) return
    const [a, b] = start.current
    start.current = null
    const dir = swipe(e.clientX - a, e.clientY - b, card.current.offsetWidth)
    if (dir) act(dir)
    else if (Math.abs(e.clientX - a) < 5 && Math.abs(e.clientY - b) < 5) show('detail', x)
    setDrag(0)
  }
  return (
    <div className="deck">
      <article
        ref={card}
        className={cx('swipe', leaving && 'leave', drag && 'drag')}
        style={{ '--dx': drag + 'px', '--rot': Math.max(-14, Math.min(14, drag * 0.036)) + 'deg' }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={() => {
          start.current = null
          setDrag(0)
        }}
      >
        <div className="work-art">
          <img className="cover" src={x.cover} draggable={false} alt={x.title} />
          <div className="art-top">
            <span className="chip">{x.cat}</span>
            <Save x={x} />
          </div>
          <button className="expand" onClick={() => show('detail', x)} aria-label="Открыть карточку">
            <ArrowsOutSimple />
          </button>
          {Math.abs(drag) > 30 && (
            <span className={cx('swipe-label', drag < 0 && 'decline')}>
              {drag < 0 ? 'Пропустить' : designer ? 'Откликнуться' : 'Пригласить'}
            </span>
          )}
        </div>
        <div className="work-copy">
          <InfoBlock x={x} />
          <button className="more" onClick={() => show('detail', x)}>
            Подробнее <ArrowUpRight weight="bold" />
          </button>
          <div className="action-row">
            <IconButton title="Вернуть карточку" onClick={undo} disabled={!undo}>
              <ArrowUUpLeft />
            </IconButton>
            <IconButton title="Пропустить" className="pass" onClick={() => act('skip')}>
              <X weight="bold" />
            </IconButton>
            <ResponseButton x={x} />
          </div>
        </div>
      </article>
      <div className="deck-foot">
        <button aria-label="Свайп влево" onClick={() => act('skip')}>
          <HandSwipeLeft />
          Пропустить
        </button>
        <b>
          {index} <i>/</i> {total}
        </b>
        <button aria-label="Свайп вправо" onClick={() => act('respond')}>
          {designer ? 'Откликнуться' : 'Пригласить'}
          <HandSwipeRight />
        </button>
      </div>
    </div>
  )
}
function Discover() {
  const { s, p, send, go, filters, setFilters, designer } = useApp()
  const pool = filterItems(
    s.items.filter((x) => x.kind === need(s.role) && !linked(s, x.id)),
    filters,
    s.people,
  )
  const cards = pool.filter((x) => !p.skipped.includes(x.id)),
    cur = cards[0]
  const lastSkip = [...p.skipped].reverse().find((id) => pool.some((x) => x.id === id))
  const undo = lastSkip ? () => send({ type: 'undo', id: lastSkip }) : undefined
  return (
    <div className="discovery">
      <Heading title={designer ? 'Заказы для тебя' : 'Дизайнеры'}>
        <Tools />
      </Heading>
      {cur ? (
        <SwipeCard
          x={cur}
          key={cur.id}
          total={pool.length}
          index={pool.length - cards.length + 1}
          undo={undo}
        />
      ) : pool.length ? (
        <Blank title="На сегодня всё" body="Ты посмотрел все карточки в этой подборке.">
          <button className="primary" onClick={() => send({ type: 'restart' })}>
            <ArrowsClockwise />
            Смотреть заново
          </button>
          <button className="textbtn" onClick={undo}>
            Вернуть последнюю
          </button>
        </Blank>
      ) : (
        <Blank title="Карточек больше нет" body="Проверь фильтры или открой общую ленту.">
          {Object.values(filters).some(Boolean) && (
            <button className="secondary" onClick={() => setFilters({})}>
              Сбросить фильтры
            </button>
          )}
          <button className="primary" onClick={() => go('feed')}>
            Открыть ленту
          </button>
        </Blank>
      )}
    </div>
  )
}
function Tile({ x, own }) {
  const { s, show } = useApp(),
    user = s.people[x.owner],
    job = x.kind === 'job',
    chat = linked(s, x.id)
  return (
    <article className="tile">
      <button className="open-tile" onClick={() => show('detail', x)} aria-label={'Открыть ' + x.title}>
        <div className="thumb">
          <img className="cover" loading="lazy" src={x.cover} alt="" />
          <span className="chip">{x.cat}</span>
        </div>
        <div className="tile-copy">
          <Person
            user={user}
            caption={job ? x.company || 'Заказчик' : x.cat + ' · Дизайнер'}
            size={34}
            rating={!job}
          />
          <h3>{x.title}</h3>
          <Costs x={x} />
          <div className="tile-ft">
            {chat ? (
              <span className="linked">
                <ChatsCircle /> {stages[chat.status]}
              </span>
            ) : job ? (
              <span>
                {x.responses} {plural(x.responses, 'отклик', 'отклика', 'откликов')}
              </span>
            ) : (
              <span>Посмотреть работу</span>
            )}
            <span className="circle">
              <ArrowUpRight weight="bold" />
            </span>
          </div>
        </div>
      </button>
      {!own && <Save x={x} />}
    </article>
  )
}
function Feed() {
  const { s, p, designer, page, show, filters, setFilters, go, q, setQ } = useApp()
  const saved = page === 'saved',
    own = page === 'posts'
  const base = own
    ? s.items.filter((x) => x.owner === s.role)
    : saved
      ? p.stars.map((id) => s.items.find((x) => x.id === id)).filter(Boolean)
      : s.items.filter((x) => x.kind === need(s.role))
  const items = own ? base : filterItems(base, { ...filters, q }, s.people)
  const reset = () => {
    setQ('')
    setFilters({})
  }
  return (
    <>
      {own && <Back to="profile">Профиль</Back>}
      {saved && <Back to="discover">К подбору</Back>}
      <Heading
        title={
          own
            ? designer
              ? 'Мои работы'
              : 'Мои заказы'
            : saved
              ? 'Избранное'
              : designer
                ? 'Лента заказов'
                : 'Лента портфолио'
        }
      >
        {own ? (
          <IconButton title="Добавить" onClick={() => show('publish')} className="solid">
            <Plus />
          </IconButton>
        ) : (
          <Tools />
        )}
      </Heading>
      {!own && (
        <label className="search">
          <MagnifyingGlass />
          <input
            type="search"
            value={q}
            placeholder={designer ? 'Поиск по заказам и заказчикам' : 'Имя, навык или название проекта'}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
      )}
      {!own && (
        <div className="chips">
          <button
            className={cx(!filters.cat && 'chosen')}
            onClick={() => setFilters({ ...filters, cat: '' })}
          >
            Все
          </button>
          {categories.map((c) => (
            <button
              key={c}
              className={cx(filters.cat === c && 'chosen')}
              onClick={() => setFilters({ ...filters, cat: filters.cat === c ? '' : c })}
            >
              {c}
            </button>
          ))}
        </div>
      )}
      {items.length ? (
        <div className="grid">
          {items.map((x) => (
            <Tile key={x.id} x={x} own={own} />
          ))}
        </div>
      ) : own ? (
        <Blank
          icon={ImageSquare}
          title={designer ? 'Покажи свои работы' : 'Здесь будут твои заказы'}
          body={designer ? 'Добавь проект, который увидят заказчики.' : 'Опиши задачу и укажи бюджет.'}
        >
          <button className="primary" onClick={() => show('publish')}>
            <Plus />
            {designer ? 'Добавить работу' : 'Создать заказ'}
          </button>
        </Blank>
      ) : saved && !base.length ? (
        <Blank
          icon={BookmarkSimple}
          title="Пока пусто"
          body="Нажми на закладку в карточке, чтобы вернуться к ней позже."
        >
          <button className="primary" onClick={() => go('discover')}>
            К подбору
          </button>
        </Blank>
      ) : (
        <Blank
          icon={MagnifyingGlass}
          title="Ничего не нашлось"
          body="Попробуй изменить запрос или убрать фильтры."
        >
          <button className="primary" onClick={reset}>
            Сбросить поиск
          </button>
        </Blank>
      )}
    </>
  )
}
function Inbox() {
  const { s, go } = useApp()
  const [tab, setTab] = useState('all')
  const all = threadsFor(s)
  const data = all.filter((t) => tab === 'all' || (tab === 'unread' ? unread(s, t) : t.status === tab))
  return (
    <section className="narrow">
      <Heading title="Чаты и задачи">
        <IconButton title="В профиль" onClick={() => go('profile')}>
          <UserCircle />
        </IconButton>
      </Heading>
      <div className="chips">
        {Object.entries({
          all: 'Все',
          talk: 'В обсуждении',
          active: 'В работе',
          done: 'Завершённые',
          unread: 'Непрочитанные',
        }).map(([v, label]) => (
          <button key={v} onClick={() => setTab(v)} className={tab === v ? 'chosen' : ''}>
            {label}
          </button>
        ))}
      </div>
      {data.length ? (
        <div className="thread-list panel">
          {data.map((t) => {
            const user = partner(s, t),
              m = t.messages.at(-1),
              isNew = unread(s, t)
            return (
              <button
                key={t.id}
                className={cx('thread-button', isNew && 'new')}
                onClick={() => go('thread/' + t.id)}
              >
                <Face user={user} size={56} />
                <div>
                  <b>{user.name}</b>
                  <span>{t.item.title}</span>
                  <small>
                    {m.by === s.role ? 'Ты: ' : ''}
                    {m.text}
                  </small>
                </div>
                <div className="thread-meta">
                  <time>{time(m.at)}</time>
                  <span className={'status ' + t.status}>{stages[t.status]}</span>
                </div>
              </button>
            )
          })}
        </div>
      ) : (
        <Blank
          icon={ChatsCircle}
          title={tab === 'unread' ? 'Все сообщения прочитаны' : 'Здесь пока нет диалогов'}
          body="В других вкладках могут быть чаты."
        />
      )}
    </section>
  )
}
function Chat({ tid }) {
  const { s, send, go, show, designer } = useApp(),
    t = threadsFor(s).find((t) => t.id === tid)
  const [value, setValue] = useState(''),
    list = useRef()
  useEffect(() => {
    if (!t) go('inbox')
    else if (unread(s, t)) send({ type: 'read', id: tid })
  }, [tid, !!t])
  useLayoutEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight
  }, [t?.messages.length])
  if (!t) return null
  const user = partner(s, t),
    remote = t.parties[other(s.role)] === other(s.role)
  const waiting = t.status === 'talk' && remote && s.role !== t.item.owner
  return (
    <section className="narrow chat-page">
      <Back to="inbox">Все чаты</Back>
      <div className="panel chat">
        <div className="chat-top">
          <button
            className="inspect-user"
            onClick={() => show('person', t.parties[other(s.role)])}
            aria-label={'Профиль · ' + user.name}
          >
            <Person user={user} caption={roles[other(s.role)]} rating={false} />
            <CaretRight />
          </button>
          <span className={'status ' + t.status}>{stages[t.status]}</span>
        </div>
        <div className="chat-project">
          <button className="subject" onClick={() => show('task', t.item)}>
            <img alt="" src={t.item.cover} />
            <span>
              <b>{t.item.title}</b>
              <small>
                {cash(t.item.price)} · {duration(t.item.days)}
              </small>
            </span>
          </button>
          {t.status === 'done' ? (
            t.ratings?.[s.role] ? (
              <span className="rated">
                <Star weight="fill" size={18} />
                {t.ratings[s.role].rating}
              </span>
            ) : (
              <button className="primary" onClick={() => show('review', t)}>
                Оставить отзыв
              </button>
            )
          ) : waiting ? (
            <button className="soft" onClick={() => show('roles')}>
              Сменить роль
            </button>
          ) : (
            <button className="primary" onClick={() => show('advance', t)}>
              {t.status === 'active' ? 'Завершить' : designer ? 'Взять в работу' : 'Принять отклик'}
            </button>
          )}
        </div>
        <div className="messages" ref={list} role="log" aria-label="Переписка">
          <div className="demo-line">
            {remote
              ? 'Демо · отвечать можно с обоих профилей в этом браузере.'
              : 'Демо-диалог. Сообщения остаются в этом браузере.'}
          </div>
          {t.messages.map((m, i) =>
            m.by === 'system' ? (
              <div key={i} className="system-msg">
                {m.text}
              </div>
            ) : (
              <div key={i} className={cx('bubble', m.by === s.role && 'out')}>
                {m.text}
                <time>{time(m.at)}</time>
              </div>
            ),
          )}
        </div>
        <form
          className="compose"
          onSubmit={(e) => {
            e.preventDefault()
            if (!value.trim()) return
            send({ type: 'send', id: t.id, text: value })
            setValue('')
          }}
        >
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            aria-label="Сообщение"
            maxLength="1600"
            placeholder="Написать сообщение…"
            autoComplete="off"
          />
          <button aria-label="Отправить" className="icon solid" disabled={!value.trim()}>
            <PaperPlaneTilt weight="fill" />
          </button>
        </form>
      </div>
    </section>
  )
}
function MenuRow({ icon: Pic, label, caption, click, children }) {
  return (
    <button onClick={click} className="menu-row">
      <Pic />
      <span>
        {label}
        {caption && <small>{caption}</small>}
      </span>
      {children || <CaretRight className="caret" />}
    </button>
  )
}
function Profile() {
  const { p, show, go, send, designer, s } = useApp()
  return (
    <>
      <Heading title="Профиль">
        <button className="soft switch" onClick={() => show('roles')}>
          <ArrowsLeftRight />
          Сменить роль
        </button>
      </Heading>
      <div className="profile-grid">
        <div className="panel bio">
          <div className="portrait">
            <Face user={p} size={88} />
            <div>
              <h2>{p.name}</h2>
              <span>{roles[s.role]}</span>
            </div>
          </div>
          <p>{p.bio}</p>
          <div className="stats">
            <div>
              <span>
                <Star weight="fill" />
                {p.rating.toFixed(1)}
              </span>
              <small>Рейтинг</small>
            </div>
            <div>
              <span>{cash(p.earnings)}</span>
              <small>{designer ? 'Заработано' : 'Потрачено'}</small>
            </div>
            <div>
              <span>{threadsFor(s).filter((x) => x.status === 'active').length}</span>
              <small>В работе</small>
            </div>
          </div>
          <button className="primary" onClick={() => show('profile')}>
            <PencilSimple />
            Изменить профиль
          </button>
          <small className="demo-note">Демоверсия · данные хранятся в этом браузере</small>
        </div>
        <div className="menu">
          <div className="panel">
            <MenuRow
              label={designer ? 'Моё портфолио' : 'Мои заказы'}
              icon={designer ? ImageSquare : Briefcase}
              click={() => go('posts')}
            />
            <MenuRow label="Избранное" icon={BookmarkSimple} click={() => go('saved')} />
            <MenuRow label="Чаты и задачи" icon={ChatsCircle} click={() => go('inbox')} />
            <MenuRow label="Мои отзывы" icon={Star} click={() => show('reviews')} />
          </div>
          <div className="panel">
            <MenuRow
              label="Индикатор новых сообщений"
              icon={Bell}
              click={() => send({ type: 'profile', patch: { notify: !p.notify } })}
            >
              <i
                className={cx('toggle', p.notify && 'yes')}
                aria-label={p.notify ? 'Включён' : 'Выключен'}
              />
            </MenuRow>
            <MenuRow label="Поделиться приложением" icon={Link} click={() => show('share')} />
            <MenuRow label="Как это работает" icon={Question} click={() => show('help')} />
          </div>
        </div>
      </div>
      <button className="reset" onClick={() => show('reset')}>
        <ArrowCounterClockwise />
        Сбросить демо
      </button>
    </>
  )
}
function Modal({ children, title, wide = false }) {
  const { close } = useApp(),
    ref = useRef()
  useLayoutEffect(() => {
    const el = ref.current
    el.showModal()
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      el.close()
      document.body.style.overflow = old
    }
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={cx('modal', wide && 'wide')}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <section className="sheet">
        <div className="sheet-top">
          <h2>{title}</h2>
          <IconButton title="Закрыть" onClick={close}>
            <X weight="bold" />
          </IconButton>
        </div>
        {children}
      </section>
    </dialog>
  )
}
function Details({ x, task }) {
  const { s, show, go } = useApp()
  const yours = x.owner === s.role
  const chats = threadsFor(s).filter((t) => t.item.id === x.id)
  return (
    <Modal title={x.kind === 'job' ? 'О заказе' : 'Работа в портфолио'} wide>
      <div className="details">
        <div className="full-art">
          <img alt={x.title} src={x.cover} />
          {!yours && !task && <Save x={x} />}
        </div>
        <div className="work-copy">
          <InfoBlock x={x} full />
          {!task && (
            <div className="action-row">
              {yours && (
                <IconButton title="Удалить публикацию" onClick={() => show('delete', x)}>
                  <Trash />
                </IconButton>
              )}
              {yours ? (
                <button className="primary" onClick={() => show('publish', x)}>
                  <PencilSimple />
                  Изменить
                </button>
              ) : (
                <ResponseButton x={x} />
              )}
            </div>
          )}
          {!task &&
            yours &&
            chats.map((t) => (
              <button className="soft" key={t.id} onClick={() => go('thread/' + t.id)}>
                <ChatsCircle />
                {partner(s, t).name}
              </button>
            ))}
        </div>
      </div>
    </Modal>
  )
}
function Member({ id }) {
  const { s, show } = useApp(),
    user = s.people[id]
  const entries = s.items.filter((x) => x.owner === id)
  const work = other(s.role) === 'design'
  return (
    <Modal title={work ? 'Дизайнер' : 'Заказчик'}>
      <div className="member">
        <Person size={60} user={user} caption={work ? 'Дизайнер' : 'Заказчик'} />
        {user.bio && <p>{user.bio}</p>}
        {!!entries.length && <h3>{work ? 'Портфолио' : 'Открытые заказы'}</h3>}
        {entries.map((x) => (
          <button className="subject" key={x.id} onClick={() => show('detail', x)}>
            <img alt="" src={x.cover} />
            <span>
              <b>{x.title}</b>
              <small>
                {x.cat} · {cash(x.price)}
              </small>
            </span>
            <CaretRight />
          </button>
        ))}
        {user.reviews?.length > 0 && (
          <>
            <h3>Отзывы</h3>
            {user.reviews.map((v, i) => (
              <div className="review" key={i}>
                <Person user={{ ...s.people[v.author], rating: v.rating }} />
                <p>{v.text}</p>
              </div>
            ))}
          </>
        )}
      </div>
    </Modal>
  )
}
function Help() {
  const { close } = useApp()
  return (
    <Modal title="Как это работает">
      <div className="explain">
        <div>
          <Cards weight="duotone" />
          <p>
            <b>Найди пару</b>Дизайнеры листают заказы, а заказчики выбирают по портфолио. Роль можно
            сменить в профиле.
          </p>
        </div>
        <div>
          <HandSwipeRight weight="duotone" />
          <p>
            <b>Решай свайпом</b>Влево, чтобы пропустить. Вправо, чтобы написать. На компьютере работают
            и стрелки клавиатуры.
          </p>
        </div>
        <div>
          <Plus weight="bold" />
          <p>
            <b>Размести своё</b>Добавь работу или опиши заказ через плюс. Карточка появится в ленте
            другой роли.
          </p>
        </div>
        <div>
          <ChatsCircle weight="duotone" />
          <p>
            <b>Договорись в чате</b>После отклика обсудите условия, начните проект и оставьте отзывы о
            работе.
          </p>
        </div>
      </div>
      <p className="muted note">
        Это демоверсия. Люди и проекты вымышлены. Всё сохраняется только в твоём браузере, без реальных
        платежей и отправки сообщений другим людям.
      </p>
      <button className="primary full" onClick={close}>
        Понятно
      </button>
    </Modal>
  )
}
function FilterForm() {
  const { filters, setFilters, close } = useApp()
  const [f, set] = useState(filters),
    field = (k) => ({ value: f[k] ?? '', onChange: (e) => set({ ...f, [k]: e.target.value }) })
  const invalid = !!(f.max && Number(f.min) > Number(f.max))
  return (
    <Modal title="Фильтры">
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault()
          if (!invalid) {
            setFilters(f)
            close()
          }
        }}
      >
        <label>
          Направление
          <select {...field('cat')}>
            <option value="">Все направления</option>
            {categories.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <div className="split">
          <label>
            Бюджет от, ₽
            <input
              type="number"
              min="0"
              max="99999999"
              inputMode="numeric"
              placeholder="0"
              {...field('min')}
            />
          </label>
          <label>
            До, ₽
            <input
              type="number"
              min="1"
              max="99999999"
              inputMode="numeric"
              placeholder="Любой"
              {...field('max')}
            />
          </label>
        </div>
        {invalid && <span role="alert">Верхняя граница меньше нижней</span>}
        <label>
          Срок
          <select {...field('days')}>
            <option value="">Любой срок</option>
            {[3, 7, 14, 30].map((v) => (
              <option value={v} key={v}>
                До {v} дней
              </option>
            ))}
          </select>
        </label>
        <label>
          Порядок
          <select {...field('sort')}>
            <option value="">Сначала новые</option>
            <option value="high">Сначала дороже</option>
            <option value="low">Сначала дешевле</option>
            <option value="fast">Сначала короткие проекты</option>
          </select>
        </label>
        <div className="form-acts">
          <button
            type="button"
            className="secondary"
            onClick={() => {
              setFilters({})
              close()
            }}
          >
            Сбросить
          </button>
          <button className="primary" disabled={invalid}>
            Применить
          </button>
        </div>
      </form>
    </Modal>
  )
}
async function photo(file, avatar) {
  if (file.size > 15 * 1024 * 1024 || !/^image\/(png|jpeg|webp|avif)$/i.test(file.type))
    throw Error('Выбери JPG, PNG, AVIF или WebP до 15 МБ.')
  const src = await createImageBitmap(file)
  const canvas = document.createElement('canvas'),
    ctx = canvas.getContext('2d')
  const limit = avatar ? 320 : 1200
  const scale = Math.min(1, limit / Math.max(src.width, src.height))
  canvas.width = Math.max(1, Math.round(src.width * scale))
  canvas.height = Math.max(1, Math.round(src.height * scale))
  ctx.drawImage(src, 0, 0, canvas.width, canvas.height)
  src.close()
  return canvas.toDataURL('image/webp', 0.84)
}
function Edit({ profile, item }) {
  const { designer, send, go, close, p, toast } = useApp()
  const [form, set] = useState(
    profile
      ? { name: p.name, bio: p.bio, avatar: p.avatar }
      : item || { cat: categories[0], cover: designer ? '' : 'work1.webp' },
  )
  const [err, error] = useState(''),
    [busy, wait] = useState(false)
  const bind = (k, required = true) => ({
    required,
    value: form[k] ?? '',
    onChange: (e) => set({ ...form, [k]: e.target.value }),
  })
  const heading = profile
    ? 'Изменить профиль'
    : item
      ? 'Редактирование'
      : designer
        ? 'Новая работа'
        : 'Новый заказ'
  const preview = profile ? form.avatar : form.cover
  const file = async (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    wait(true)
    error('')
    try {
      const img = await photo(f, profile)
      set((prev) => ({ ...prev, [profile ? 'avatar' : 'cover']: img }))
    } catch (ex) {
      error(ex.name === 'Error' ? ex.message : 'Не удалось прочитать изображение. Выбери другое.')
    } finally {
      wait(false)
    }
  }
  const submit = (e) => {
    e.preventDefault()
    const needed = profile ? ['name'] : ['title', 'body']
    if (needed.some((k) => !form[k]?.trim())) return error('Заполни обязательные поля.')
    if (!preview) return error('Добавь обложку работы или выбери пример.')
    if (profile) {
      send({ type: 'profile', patch: { ...form, name: form.name.trim() } })
      close()
      toast('Профиль обновлён')
    } else {
      send({
        type: 'publish',
        item: {
          ...form,
          title: form.title.trim(),
          body: form.body.trim(),
          days: +form.days,
          price: +form.price,
        },
      })
      go('posts')
      toast(
        item
          ? 'Изменения сохранены'
          : designer
            ? 'Работа в ленте заказчика'
            : 'Заказ в ленте дизайнера',
      )
    }
  }
  return (
    <Modal title={heading}>
      <form className="form" onSubmit={submit}>
        <div className="upload">
          {preview ? (
            <img alt="Предпросмотр" className={profile ? 'face' : ''} src={preview} />
          ) : (
            <ImageSquare size={40} />
          )}
          <label className="soft">
            <UploadSimple />
            {profile ? 'Сменить фото' : preview ? 'Загрузить обложку' : 'Выбрать обложку'}
            <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={file} />
          </label>
        </div>
        {!profile && (
          <div className="samples">
            {Array.from({ length: 6 }, (_, i) => 'work' + (i + 1) + '.webp').map((url, i) => (
              <button
                type="button"
                key={url}
                aria-pressed={url === preview}
                aria-label={'Пример обложки ' + (i + 1)}
                className={url === preview ? 'selected' : ''}
                onClick={() => set({ ...form, cover: url })}
              >
                <img alt="" src={url} />
              </button>
            ))}
          </div>
        )}
        {profile ? (
          <>
            <label>
              Имя и фамилия
              <input maxLength="45" {...bind('name')} />
            </label>
            <label>
              О себе
              <textarea rows="4" maxLength="240" {...bind('bio', false)} />
            </label>
          </>
        ) : (
          <>
            <label>
              {designer ? 'Название работы' : 'Что нужно сделать?'}
              <input
                placeholder={designer ? 'Мобильный банк' : 'Например, логотип для пекарни'}
                maxLength="80"
                {...bind('title')}
              />
            </label>
            <label>
              Направление
              <select {...bind('cat')}>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              {designer ? 'О проекте' : 'Описание заказа'}
              <textarea
                placeholder={
                  designer
                    ? 'Над чем ты работал и что получилось?'
                    : 'Опиши задачу и ожидаемый результат'
                }
                rows="3"
                maxLength="1400"
                {...bind('body')}
              />
            </label>
            <div className="split">
              <label>
                {designer ? 'Цена от, ₽' : 'Бюджет, ₽'}
                <input
                  placeholder="25 000"
                  type="number"
                  min="1"
                  max="99999999"
                  inputMode="numeric"
                  {...bind('price')}
                />
              </label>
              <label>
                Срок в днях
                <input
                  placeholder="14"
                  type="number"
                  min="1"
                  max="365"
                  inputMode="numeric"
                  {...bind('days')}
                />
              </label>
            </div>
            <small>Публикацию увидишь в ленте, если сменишь роль. Другим людям она недоступна.</small>
          </>
        )}
        {err && <span role="alert">{err}</span>}
        <button className="primary" disabled={busy}>
          {busy ? 'Обработка…' : profile || item ? 'Сохранить' : 'Опубликовать'}
        </button>
      </form>
    </Modal>
  )
}
function Reply({ item: x, review = false }) {
  const { designer, send, close, go, toast } = useApp()
  const [text, set] = useState(''),
    [score, rate] = useState(5)
  const title = review ? 'Оставить отзыв' : designer ? 'Откликнуться' : 'Предложить проект'
  const submit = (e) => {
    e.preventDefault()
    if (!text.trim()) return
    const next = send({ type: review ? 'review' : 'respond', text, id: x.id, stars: score })
    if (review) {
      close()
      toast('Отзыв сохранён')
    } else {
      const t = linked(next, x.id)
      if (t) go('thread/' + t.id)
    }
  }
  return (
    <Modal title={title}>
      <form className="form" onSubmit={submit}>
        <p className="mini-title">{review ? x.item.title : x.title}</p>
        {review && (
          <div className="rating-bar">
            {[1, 2, 3, 4, 5].map((i) => (
              <IconButton key={i} title={'Оценка ' + i} onClick={() => rate(i)}>
                <Star weight={i <= score ? 'fill' : 'regular'} />
              </IconButton>
            ))}
          </div>
        )}
        <label>
          {review ? 'Как прошла работа?' : designer ? 'Сообщение заказчику' : 'Сообщение дизайнеру'}
          <textarea
            rows="5"
            maxLength="1400"
            placeholder={
              review
                ? 'Расскажи о совместной работе'
                : designer
                  ? 'Расскажи об опыте и когда сможешь начать'
                  : 'Расскажи о задаче, бюджете и сроках'
            }
            value={text}
            onChange={(e) => set(e.target.value)}
            required
          />
        </label>
        {!text && !review && (
          <button
            type="button"
            className="textbtn"
            onClick={() =>
              set(
                designer
                  ? 'Привет! Заинтересовал ваш проект. Могу начать на этой неделе. Обсудим детали?'
                  : 'Привет! Понравилась ваша работа. Хочу обсудить похожий проект. Когда вы свободны?',
              )
            }
          >
            Подставить пример
          </button>
        )}
        <small>Демо · сообщение сохранится в этом браузере.</small>
        <button className="primary" disabled={!text.trim()}>
          <PaperPlaneTilt weight="fill" />
          {review ? 'Сохранить отзыв' : 'Отправить'}
        </button>
      </form>
    </Modal>
  )
}
function Share() {
  const [done, set] = useState(false),
    entry = useRef()
  const url = location.href.split('#')[0].split('?')[0]
  return (
    <Modal title="Поделиться приложением">
      <div className="form">
        <p>Друг откроет свою демоверсию Chloe Link. Твои чаты и профиль останутся у тебя.</p>
        <input
          ref={entry}
          readOnly
          aria-label="Ссылка на приложение"
          value={url}
          onFocus={(e) => e.target.select()}
        />
        <button
          className="primary"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(url)
              set(true)
            } catch {
              entry.current.select()
              set(document.execCommand('copy'))
            }
          }}
        >
          {done ? <Check /> : <Copy />}
          {done ? 'Ссылка скопирована' : 'Скопировать ссылку'}
        </button>
      </div>
    </Modal>
  )
}
function Overlays() {
  const { modal, close, choose, send, s, p, toast, go } = useApp()
  if (!modal) return null
  const { name, data } = modal
  switch (name) {
    case 'publish':
      return <Edit item={data} />
    case 'profile':
      return <Edit profile />
    case 'help':
      return <Help />
    case 'filters':
      return <FilterForm />
    case 'detail':
    case 'task':
      return <Details x={data} task={name === 'task'} />
    case 'respond':
    case 'review':
      return <Reply item={data} review={name === 'review'} />
    case 'share':
      return <Share />
    case 'person':
      return <Member id={data} />
    case 'roles':
      return (
        <Modal title="Сменить роль">
          <div className="form">
            <p>У каждой роли свой профиль. Все чаты и публикации останутся на месте.</p>
            {Object.entries(roles).map(([v, n]) => (
              <button
                key={v}
                className="pick-role"
                onClick={() => (s.role === v ? close() : choose(v))}
              >
                <Person user={s.people[v]} caption={n} rating={false} />
                {s.role === v ? <Check weight="bold" /> : <CaretRight />}
              </button>
            ))}
          </div>
        </Modal>
      )
    case 'reviews':
      return (
        <Modal title="Мои отзывы">
          {p.reviews.map((v, i) => (
            <div className="review" key={i}>
              <Person user={{ ...s.people[v.author], rating: v.rating }} />
              <p>{v.text}</p>
            </div>
          ))}
        </Modal>
      )
    default: {
      const finish = data?.status === 'active'
      const [title, description, ok, fn] =
        name === 'advance'
          ? [
              finish ? 'Завершить задачу?' : 'Начать работу?',
              data.item.title + ' · ' + cash(data.item.price),
              finish ? 'Завершить' : 'Начать',
              () => {
                send({ type: 'advance', id: data.id })
                close()
                toast(finish ? 'Задача завершена' : 'Проект в работе')
              },
            ]
          : name === 'delete'
            ? [
                'Удалить публикацию?',
                'Карточка исчезнет из ленты. Переписка сохранится.',
                'Удалить',
                () => {
                  send({ type: 'remove', id: data.id })
                  close()
                  toast('Публикация удалена')
                },
              ]
            : [
                'Сбросить демо?',
                'Личные изменения обеих ролей, заявки и переписка будут удалены из этого браузера. Останутся только исходные примеры.',
                'Сбросить',
                () => {
                  send({ type: 'reset' })
                  go('start')
                },
              ]
      return (
        <Modal title={title}>
          <p className="confirm-text">{description}</p>
          <div className="form-acts">
            <button className="secondary" onClick={close}>
              Отмена
            </button>
            <button className={cx('primary', name !== 'advance' && 'red')} onClick={fn}>
              {ok}
            </button>
          </div>
        </Modal>
      )
    }
  }
}
function App() {
  const [s, setState] = useState(load),
    [route, setRoute] = useState(path),
    [modal, dialog] = useState(null)
  const [filters, setFilters] = useState({}),
    [q, setQ] = useState(''),
    [message, say] = useState(''),
    [storageError, fail] = useState(false),
    timer = useRef()
  const p = activeProfile(s),
    designer = s.role === 'design',
    page = !p || !route[0] ? 'start' : Object.hasOwn(labels, route[0]) ? route[0] : 'discover'
  const toast = (txt) => {
    say(txt)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => say(''), 2300)
  }
  const close = () => dialog(null),
    show = (name, data) => dialog({ name, data })
  const send = (action) => {
    const next = reduce(s, action)
    setState(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
      fail(false)
    } catch {
      fail(true)
    }
    return next
  }
  const go = (to) => {
    close()
    setQ('')
    setRoute(to.split('/'))
    if (location.hash !== '#' + to) location.hash = to
    window.scrollTo(0, 0)
  }
  const choose = (role) => {
    send({ type: 'role', role })
    setFilters({})
    go('discover')
  }
  useEffect(() => {
    const navigation = () => {
      setRoute(path())
      close()
      setQ('')
      window.scrollTo(0, 0)
    }
    const reload = (e) => {
      if (e.key === key) {
        setState(load())
        close()
      }
    }
    window.addEventListener('hashchange', navigation)
    window.addEventListener('storage', reload)
    return () => {
      window.removeEventListener('hashchange', navigation)
      window.removeEventListener('storage', reload)
    }
  }, [])
  useEffect(() => {
    document.title = labels[page] + ' · Chloe Link'
  }, [page])
  return (
    <Context.Provider
      value={{
        s,
        p,
        page,
        designer,
        show,
        modal,
        close,
        choose,
        send,
        go,
        toast,
        filters,
        setFilters,
        q,
        setQ,
      }}
    >
      {page === 'start' ? (
        <Intro />
      ) : (
        <div className={cx('shell', page === 'thread' && 'messaging')}>
          <Navigation />
          <main className={cx('body', 'page-' + page)} key={page + s.role}>
            {page === 'discover' ? (
              <Discover />
            ) : page === 'profile' ? (
              <Profile />
            ) : page === 'inbox' ? (
              <Inbox />
            ) : page === 'thread' ? (
              <Chat tid={route[1]} />
            ) : (
              <Feed />
            )}
          </main>
        </div>
      )}
      <Overlays key={modal?.name} />
      {message && !modal && (
        <div role="status" className="toast">
          <CheckCircle weight="fill" size={21} />
          {message}
        </div>
      )}
      {storageError && (
        <button onClick={() => fail(false)} className="toast danger" role="alert">
          Хранилище недоступно. Изменения видны до перезагрузки. <X />
        </button>
      )}
    </Context.Provider>
  )
}
createRoot(document.getElementById('root')).render(<App />)
