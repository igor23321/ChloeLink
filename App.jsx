import React, { createContext, useContext, useState, useRef, useEffect, useLayoutEffect } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowsLeftRight,
  CaretLeft,
  ArrowsOutSimple,
  Sun,
  Moon,
  LinkSimple,
  Paperclip,
  UserCircle,
  Cards,
  PaperPlaneTilt,
  Heart,
  Wallet,
  SquaresFour,
  SlidersHorizontal,
  Briefcase,
  ChatsCircle,
  UploadSimple,
  ArrowUpRight,
  Question,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  ArrowRight,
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
  ArrowsClockwise,
  ImageSquare,
  HandSwipeRight,
  CheckCircle,
  ArrowCounterClockwise,
} from '@phosphor-icons/react'
import {
  init,
  restore,
  jobCovers,
  workCovers,
  reduce,
  filterItems,
  threadsFor,
  unread,
  deckWindow,
  deckGesture,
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
}
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(key))
    return restore(s)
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
          {user.rating.toFixed(1).replace('.', ',')}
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
function Navigation() {
  const { s, p, page, go, show } = useApp()
  const hasNew = p.notify && threadsFor(s).some((t) => unread(s, t))
  const current = page === 'thread' ? 'inbox' : page === 'posts' ? 'profile' : page
  const routes = [
    ['discover', Cards],
    ['feed', SquaresFour],
    ['saved', Heart],
    ['inbox', ChatsCircle],
  ]
  const create = () => show('create')
  return (
    <>
      <header className="top">
        <div className="bar">
          <button className="brand" onClick={() => go('discover')} aria-label="Chloe Link, подбор">
            <LinkSimple weight="bold" />
            Chloe Link
          </button>
          <nav className="routes" aria-label="Разделы">
            {routes.map(([name, Icon], index) => (
              <React.Fragment key={name}>
                {index === 2 && (
                  <IconButton title="Разместить" className="compose-mobile solid" onClick={create}>
                    <Plus weight="bold" />
                  </IconButton>
                )}
                <button
                  className={cx('route', current === name && 'selected')}
                  aria-current={current === name ? 'page' : undefined}
                  onClick={() => go(name)}
                >
                  <span className="navpic">
                    <Icon weight={current === name ? 'fill' : 'regular'} />
                    {name === 'inbox' && hasNew && <i aria-label="Есть новые сообщения" />}
                  </span>
                  {labels[name]}
                </button>
              </React.Fragment>
            ))}
          </nav>
          <div className="tools">
            <button className="create-btn primary" onClick={create}>
              <Plus weight="bold" />
              Разместить
            </button>
            <button className="me" aria-label="Профиль" onClick={() => go('profile')}>
              <Face user={p} size={40} />
              <span>
                <b>{p.name.split(' ')[0]}</b>
                <small>{roles[s.role]}</small>
              </span>
              <CaretRight weight="bold" size={14} />
            </button>
          </div>
        </div>
      </header>
    </>
  )
}
function RoleTabs() {
  const { s, choose, page } = useApp()
  return (
    <div className="role-tabs" data-role={s.role} role="group" aria-label="Что показывать">
      {[
        ['design', 'Заказы'],
        ['client', 'Портфолио'],
      ].map(([r, n]) => (
        <button
          key={r}
          className={cx(s.role === r && 'chosen')}
          aria-pressed={s.role === r}
          onClick={() => {
            if (s.role !== r) choose(r, page)
          }}
        >
          {n}
        </button>
      ))}
    </div>
  )
}
function PublishChoice() {
  const { s, send, show, setFilters, setQ, go } = useApp()
  const start = (role) => {
    if (role !== s.role) {
      send({ type: 'role', role })
      setFilters({})
      setQ('')
      go('discover')
    }
    show('publish')
  }
  return (
    <Modal title="Что разместить?">
      <div className="create-options">
        <button onClick={() => start('client')}>
          <Briefcase weight="duotone" />
          <span>
            <b>Заказ</b>
            <small>Найти дизайнера для проекта</small>
          </span>
          <CaretRight />
        </button>
        <button onClick={() => start('design')}>
          <ImageSquare weight="duotone" />
          <span>
            <b>Работу в портфолио</b>
            <small>Показать свой проект заказчикам</small>
          </span>
          <CaretRight />
        </button>
      </div>
      <p className="muted note">
        Заказы публикуются от имени заказчика, работы от имени дизайнера. Профиль переключится
        автоматически.
      </p>
    </Modal>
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
      <Heart weight={on ? 'fill' : 'regular'} />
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
  return <FilterButton />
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
function InfoBlock({ x }) {
  const { s, show } = useApp()
  const user = s.people[x.owner]
  const person = (
    <Person user={user} caption={x.kind === 'job' ? x.company || 'Заказчик' : 'Дизайнер · ' + x.cat} />
  )
  return (
    <>
      {x.owner === s.role ? (
        person
      ) : (
        <button className="inspect-user" onClick={() => show('person', x.owner)}>
          {person}
          <CaretRight />
        </button>
      )}
      <div className="about">
        <h2>{x.title}</h2>
        <Costs x={x} />
        <p>{x.body}</p>
        {x.brief && <p>{x.brief}</p>}
      </div>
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
function FilterButton() {
  const { show, filters } = useApp()
  const n = Object.values(filters).filter(Boolean).length
  return (
    <IconButton title="Фильтры" className={cx('filter', n && 'active')} onClick={() => show('filters')}>
      <SlidersHorizontal weight="bold" />
      <span>Фильтры</span>
      {n > 0 && <em>{n}</em>}
    </IconButton>
  )
}
function Gallery({ x, onOpen, showSave = true, detail = false, first = 0, remember }) {
  const images = [x.cover, ...(x.gallery || [])]
  const [index, setIndex] = useState(Math.min(first, images.length - 1))
  function selectImage(i) {
    setIndex(i)
    remember?.(i)
  }
  const step = (dir) => selectImage((index + dir + images.length) % images.length)
  const pic = (
    <img
      draggable={false}
      key={images[index]}
      className="cover"
      src={images[index]}
      alt={detail ? x.title : ''}
      fetchPriority="high"
    />
  )
  return (
    <div
      className={cx('gallery', detail && 'full-art', detail && !x.cover.startsWith('data:') && 'stock')}
    >
      <button
        className={cx('open-work', images[index] === 'bloom.webp' && 'bloom-cover')}
        onClick={() => onOpen(index)}
        aria-label={(detail ? 'Увеличить ' : 'Открыть ') + x.title}
      >
        {pic}
      </button>
      {!detail && <span className="chip">{x.cat}</span>}
      {showSave && <Save x={x} />}
      {images.length > 1 && (
        <>
          <IconButton title="Предыдущее фото" className="gallery-prev" onClick={() => step(-1)}>
            <CaretLeft weight="bold" />
          </IconButton>
          <IconButton title="Следующее фото" className="gallery-next" onClick={() => step(1)}>
            <CaretRight weight="bold" />
          </IconButton>
          <div className="photonav">
            {images.map((url, i) => (
              <button
                type="button"
                aria-label={'Фото ' + (i + 1)}
                aria-pressed={i === index}
                key={url}
                onClick={() => selectImage(i)}
              >
                <i />
              </button>
            ))}
          </div>
        </>
      )}
      <IconButton className="enlarge" title="На весь экран" onClick={() => onOpen(index, true)}>
        <ArrowsOutSimple weight="bold" />
      </IconButton>
    </div>
  )
}
function Viewer({ item: x, first }) {
  const { close } = useApp()
  const images = [x.cover, ...(x.gallery || [])]
  const [at, setAt] = useState(first)
  const step = (dir) => setAt((i) => (i + dir + images.length) % images.length)
  useEffect(() => {
    const key = (e) => {
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [images.length])
  return (
    <Modal title={x.title} wide>
      <div className="viewing">
        <button onClick={close} aria-label="Свернуть изображение">
          <img src={images[at]} alt={x.title} />
        </button>
        {images.length > 1 && (
          <div className="view-nav">
            <IconButton title="Предыдущее фото" onClick={() => step(-1)}>
              <CaretLeft />
            </IconButton>
            {at + 1} / {images.length}
            <IconButton title="Следующее фото" onClick={() => step(1)}>
              <CaretRight />
            </IconButton>
          </div>
        )}
      </div>
    </Modal>
  )
}
const motionOff = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// A single surface for the active card, its neighbours and the card underneath a swipe.
// Key by publication rather than slot to let the same artwork glide into focus.
function ProjectFace({ item, active, onOpen, onZoom, slide, select }) {
  const images = [item.cover, ...(item.gallery || [])]
  const at = active ? Math.min(slide, images.length - 1) : 0
  const portrait = ['viso-portrait.webp', 'viso-product.webp', 'airwave.webp'].includes(images[at])
  return (
    <div
      className={cx('project-art', portrait && 'is-tall', images[at] === 'airwave.webp' && 'album-art')}
    >
      {images.map(
        (url, i) =>
          (active || i === 0) && (
            <img
              key={url}
              draggable={false}
              src={url}
              fetchPriority={active && at === i ? 'high' : 'auto'}
              className={cx('cover', at === i && 'is-shown')}
              alt=""
            />
          ),
      )}
      {active && (
        <>
          <button
            type="button"
            className="inspect-cover"
            aria-label={'Открыть ' + item.title}
            onClick={onOpen}
          />
          {images.length > 1 && (
            <>
              <div className="reel" role="group" aria-label="Фото проекта">
                {images.map((url, i) => (
                  <button
                    type="button"
                    key={url}
                    className="reel-part"
                    aria-label={'Фото ' + (i + 1)}
                    aria-pressed={i === at}
                    onClick={() => select(i)}
                  >
                    <span />
                  </button>
                ))}
              </div>
              {[-1, 1].map((n) => (
                <button
                  type="button"
                  key={n}
                  className={cx('reel-side', n === 1 ? 'forward' : 'backward')}
                  onClick={() => select((at + n + images.length) % images.length)}
                  aria-label={n === 1 ? 'Следующее фото' : 'Предыдущее фото'}
                >
                  {n === 1 ? <CaretRight weight="bold" /> : <CaretLeft weight="bold" />}
                </button>
              ))}
            </>
          )}
          <div className={cx('project-tools', images.length > 1 && 'has-reel')}>
            <span>{item.cat}</span>
            <IconButton title="На весь экран" className="zoom-project" onClick={onZoom}>
              <ArrowsOutSimple weight="bold" />
            </IconButton>
          </div>
        </>
      )}
    </div>
  )
}

function ProjectTerms({ x }) {
  return (
    <>
      <span>
        <Wallet weight="regular" />
        <span className="sr">{x.kind === 'work' ? 'Стоимость' : 'Бюджет'}</span>
        {x.kind === 'work' ? 'от ' : ''}
        {cash(x.price)}
      </span>
      <span>
        <Clock />
        <span className="sr">Срок</span>
        {duration(x.days)}
      </span>
    </>
  )
}

function DeckCard({ x, slot, focusCard, run, visit, events, returning }) {
  const { s, show, designer } = useApp()
  const user = s.people[x.owner]
  const active = slot === 'front'
  const [slide, select] = useState(0)
  useEffect(() => {
    if (!active) select(0)
  }, [active])
  const open = () => show('detail', { ...x, first: slide })
  const reply = designer ? 'Откликнуться' : 'Предложить проект'
  return (
    <article className={cx('stack-slot', slot, returning && 'returning')} aria-label={x.title}>
      <div className="fly" data-slide={slide} ref={active ? focusCard : null} {...(active ? events : {})}>
        <div className="art-card">
          <ProjectFace
            item={x}
            active={active}
            onOpen={open}
            slide={slide}
            select={select}
            onZoom={() => show('zoom', { item: x, first: slide })}
          />
          {active ? (
            <>
              <div className="signal pass" aria-hidden="true">
                <X weight="bold" />
                Пропустить
              </div>
              <div className="signal respond" aria-hidden="true">
                <PaperPlaneTilt weight="fill" />
                {designer ? 'Откликнуться' : 'Предложить'}
              </div>
              <div className="signal expand" aria-hidden="true">
                <ArrowUp weight="bold" />
                {designer ? 'Бриф' : 'О работе'}
              </div>
              <div className="project-foot">
                <button type="button" className="project-person" onClick={() => show('person', x.owner)}>
                  <Face user={user} size={32} />
                  <b>{user.name}</b>
                  <span>
                    <Star weight="fill" />
                    {user.rating.toFixed(1).replace('.', ',')}
                  </span>
                </button>
                <h1>
                  <button type="button" onClick={open} className="project-name">
                    {x.title}
                  </button>
                </h1>
                <div className={cx('project-terms', x.price >= 1000000 && 'big-price')}>
                  <ProjectTerms x={x} />
                  <button
                    onClick={open}
                    className="project-more"
                    aria-label={designer ? 'Весь бриф' : 'О работе'}
                  >
                    <span>{designer ? 'Бриф' : 'О работе'}</span>
                    <ArrowUpRight weight="bold" />
                  </button>
                </div>
                <div className="choices">
                  <IconButton
                    title="Пропустить"
                    className="pass-button"
                    onClick={() => run('skip')}
                    aria-keyshortcuts="ArrowLeft"
                  >
                    <X weight="bold" />
                  </IconButton>
                  <button
                    className="message-button"
                    onClick={() => run('respond')}
                    aria-keyshortcuts="ArrowRight"
                  >
                    {reply}
                    <PaperPlaneTilt weight="fill" />
                  </button>
                  <Save x={x} />
                </div>
              </div>
            </>
          ) : (
            <button
              className="neighbour"
              aria-label={'Показать карточку «' + x.title + '»'}
              onClick={() => visit(x.id)}
            >
              <span className="neighbour-copy">
                <b>{x.title}</b>
                <span className="neighbour-terms">
                  <ProjectTerms x={x} />
                </span>
              </span>
            </button>
          )}
        </div>
      </div>
    </article>
  )
}

function ProjectDeck({ previous, current, next, undo, pick, restored }) {
  const { modal, show, send, designer } = useApp()
  const track = useRef(null)
  const focusCard = useRef(null)
  const start = useRef(null)
  const noClick = useRef(false)
  const leaving = useRef(null)
  const wheel = useRef({ sum: 0, last: 0, turn: -Infinity })
  const clear = () => {
    const trackEl = track.current
    if (!trackEl) return
    trackEl.classList.remove('dragging', 'committing')
    for (const k of ['--dx', '--dy', '--angle', '--plus', '--minus', '--lifted', '--reveal'])
      trackEl.style.removeProperty(k)
  }
  useLayoutEffect(() => {
    start.current = null
    noClick.current = false
    clear()
    return () => {
      leaving.current?.cancel()
      leaving.current = null
    }
  }, [current.id])
  const visit = (id) => {
    if (!modal && !start.current && !leaving.current) pick(id)
  }
  const run = (action) => {
    if (leaving.current || modal) return
    start.current = null
    if (action === 'detail') {
      clear()
      show('detail', { ...current, first: Number(focusCard.current?.dataset.slide || 0) })
      return
    }
    if (action === 'respond') {
      clear()
      show('respond', current)
      return
    }
    const finish = () => {
      send({ type: 'skip', id: current.id })
      pick(next?.id ?? null)
    }
    const card = focusCard.current
    if (!card || motionOff() || !card.animate) {
      finish()
      return
    }
    const from = getComputedStyle(card).transform
    track.current.classList.remove('dragging')
    track.current.classList.add('committing')
    const distance = Math.max(innerWidth * 0.52 + card.offsetWidth * 0.82, card.offsetWidth * 1.35)
    const anim = card.animate(
      [
        { transform: from, opacity: 1 },
        { transform: 'translate3d(-' + distance + 'px,32px,0) rotate(-17deg)', opacity: 0 },
      ],
      { duration: 285, easing: 'cubic-bezier(.36,.02,.47,1)', fill: 'forwards' },
    )
    leaving.current = anim
    anim.onfinish = () => {
      if (leaving.current === anim) finish()
    }
  }
  useEffect(() => {
    function arrows(e) {
      if (
        modal ||
        e.defaultPrevented ||
        e.metaKey ||
        e.altKey ||
        e.ctrlKey ||
        e.repeat ||
        leaving.current ||
        start.current ||
        e.target.closest('input,textarea,select,[contenteditable=true]')
      )
        return
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault()
        run(e.key === 'ArrowLeft' ? 'skip' : 'respond')
      } else if (e.key === 'ArrowUp' && undo) {
        e.preventDefault()
        undo()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        run('detail')
      }
    }
    window.addEventListener('keydown', arrows)
    return () => window.removeEventListener('keydown', arrows)
  })
  // A wheel gesture only browses, it cannot decline an order or send a message.
  const roll = (e) => {
    if (
      !next ||
      e.ctrlKey ||
      e.metaKey ||
      modal ||
      start.current ||
      leaving.current ||
      !matchMedia('(min-width:761px)').matches ||
      document.documentElement.scrollHeight > innerHeight + 2
    )
      return
    const a = wheel.current
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
    const gap = e.timeStamp - a.last
    a.last = e.timeStamp
    if (gap > 150) a.sum = 0
    if (e.timeStamp - a.turn < 410 || (gap < 95 && a.sum === null)) return
    a.sum += delta * (e.deltaMode === 0 ? 1 : 24)
    if (Math.abs(a.sum) < 42) return
    visit(a.sum > 0 ? next.id : (previous || next).id)
    a.turn = e.timeStamp
    a.sum = null
  }
  const down = (e) => {
    noClick.current = false
    if (
      e.button !== 0 ||
      !e.isPrimary ||
      leaving.current ||
      modal ||
      e.target.closest('.choices,.project-tools,.project-more,.reel,.project-person')
    )
      return
    start.current = {
      x: e.clientX,
      y: e.clientY,
      t: e.timeStamp,
      pid: e.pointerId,
      w: focusCard.current.offsetWidth,
      tracking: false,
      reduced: motionOff(),
    }
  }
  const move = (e) => {
    const a = start.current
    if (!a || e.pointerId !== a.pid) return
    const dx = e.clientX - a.x,
      dy = e.clientY - a.y
    if (!a.tracking) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 7) return
      a.tracking = true
      noClick.current = true
      focusCard.current.setPointerCapture(e.pointerId)
      track.current.classList.add('dragging')
    }
    const vertical = Math.abs(dy) > Math.abs(dx) * 1.25
    const d = Math.min(90, a.w * 0.2)
    const progress = vertical ? 0 : Math.min(1, Math.max(-1, dx / d))
    const y = vertical ? Math.max(-72, Math.min(20, dy * 0.54)) : Math.max(-42, Math.min(42, dy * 0.17))
    const x = vertical ? dx * 0.12 : dx
    const style = track.current.style
    const n = a.reduced
    style.setProperty('--dx', (n ? 0 : x) + 'px')
    style.setProperty('--dy', (n ? 0 : y) + 'px')
    style.setProperty('--angle', (n ? 0 : Math.max(-13, Math.min(13, (x / a.w) * 16))) + 'deg')
    style.setProperty('--minus', Math.max(0, -progress))
    style.setProperty('--plus', Math.max(0, progress))
    style.setProperty('--lifted', vertical ? Math.max(0, Math.min(1, -dy / d)) : 0)
    style.setProperty('--reveal', n ? 0 : Math.min(1, (Math.abs(x) / a.w) * 2))
  }
  const up = (e, cancel = false) => {
    const a = start.current
    if (!a || e.pointerId !== a.pid) return
    start.current = null
    if (!a.tracking) return
    const dir = cancel ? null : deckGesture(e.clientX - a.x, e.clientY - a.y, a.w, e.timeStamp - a.t)
    if (dir) run(dir)
    else clear()
  }
  const events = {
    onPointerDown: down,
    onPointerMove: move,
    onPointerUp: (e) => up(e),
    onPointerCancel: (e) => up(e, true),
    onLostPointerCapture: (e) => {
      if (e.target === focusCard.current) up(e, true)
    },
    onPointerLeave: () => {
      if (!start.current?.tracking) start.current = null
    },
    onClickCapture: (e) => {
      if ((noClick.current && e.detail) || leaving.current) {
        e.preventDefault()
        e.stopPropagation()
        noClick.current = false
      }
    },
  }
  return (
    <div ref={track} className="deck" onWheel={roll}>
      {[
        [previous, 'before'],
        [current, 'front'],
        [next, 'after'],
      ].map(
        ([x, slot]) =>
          x && (
            <DeckCard
              x={x}
              slot={slot}
              key={x.id}
              returning={restored === x.id}
              focusCard={focusCard}
              run={run}
              visit={visit}
              events={events}
            />
          ),
      )}
      <span role="status" className="sr">
        {current.title}, {cash(current.price)}, {duration(current.days)}
      </span>
      <button className="deck-help" aria-label="Как листать карточки" onClick={() => show('help')}>
        <span>
          <kbd>
            <ArrowLeft weight="bold" />
          </kbd>
          Пропустить
        </span>
        <span>
          <kbd>
            <ArrowDown weight="bold" />
          </kbd>
          {designer ? 'Бриф' : 'О работе'}
        </span>
        <span>
          <kbd>
            <ArrowRight weight="bold" />
          </kbd>
          {designer ? 'Откликнуться' : 'Предложить проект'}
        </span>
      </button>
    </div>
  )
}

function Discover() {
  const { s, p, send, go, filters, setFilters } = useApp()
  const [picked, setPicked] = useState(null)
  const [restored, setRestored] = useState(null)
  const pick = (id) => {
    setRestored(null)
    setPicked(id)
  }
  const pool = filterItems(
    s.items.filter((x) => x.kind === need(s.role) && !linked(s, x.id)),
    filters,
    s.people,
  )
  const remaining = pool.filter((x) => !p.skipped.includes(x.id))
  const cards = deckWindow(remaining, picked)
  const lastSkip = [...p.skipped].reverse().find((id) => pool.some((x) => x.id === id))
  const undo = lastSkip
    ? () => {
        send({ type: 'undo', id: lastSkip })
        setPicked(lastSkip)
        if (cards.current) setRestored(lastSkip)
      }
    : null
  useEffect(() => pick(null), [filters])
  return (
    <div className="discovery">
      {cards.current && (
        <div className="studio-light" aria-hidden="true">
          <img key={cards.current.id} src={cards.current.cover} alt="" draggable={false} />
        </div>
      )}
      <div className="deck-controls">
        <IconButton
          title="Вернуть карточку"
          className="undo"
          disabled={!undo}
          onClick={undo}
          aria-keyshortcuts="ArrowUp"
        >
          <ArrowCounterClockwise weight="bold" />
        </IconButton>
        <RoleTabs />
        <FilterButton />
      </div>
      {cards.current ? (
        <ProjectDeck {...cards} key={s.role} restored={restored} undo={undo} pick={pick} />
      ) : pool.length ? (
        <Blank
          title="Подборка закончилась"
          body="Ты просмотрел все карточки. Можно вернуться к пропущенным."
        >
          <button
            className="primary"
            onClick={() => {
              pick(null)
              send({ type: 'restart' })
            }}
          >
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
          <img
            className={cx('cover', x.cover === 'viso-portrait.webp' && 'focus-high')}
            loading="lazy"
            src={x.cover}
            alt=""
          />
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
        <div className="find">
          <RoleTabs />
          <label className="search">
            <MagnifyingGlass />
            <input
              type="search"
              value={q}
              placeholder={designer ? 'Поиск по заказам и заказчикам' : 'Дизайнер, навык или проект'}
              onChange={(e) => setQ(e.target.value)}
            />
          </label>
        </div>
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
          icon={Heart}
          title="Пока пусто"
          body="Нажми на сердечко в карточке, чтобы вернуться к ней позже."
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
                  <span key={t.status} className={'status ' + t.status}>
                    {stages[t.status]}
                  </span>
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
                {m.image && (
                  <button
                    className="chat-image"
                    onClick={() =>
                      show('zoom', { item: { title: 'Вложение', cover: m.image }, first: 0 })
                    }
                  >
                    <img alt="Открыть вложение" src={m.image} />
                  </button>
                )}
                {m.attachment && (
                  <button className="attached" onClick={() => show('task', m.attachment)}>
                    <img alt="" src={m.attachment.cover} />
                    <span>
                      <Paperclip /> {m.attachment.title}
                    </span>
                  </button>
                )}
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
  const { p, show, go, send, designer, s, light, toggleTheme } = useApp()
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
                {p.rating.toFixed(1).replace('.', ',')}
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
            <MenuRow label="Избранное" icon={Heart} click={() => go('saved')} />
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
            <MenuRow label="Светлая тема" icon={light ? Sun : Moon} click={toggleTheme}>
              <i className={cx('toggle', light && 'yes')} aria-label={light ? 'Включена' : 'Выключена'} />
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
  function dismiss() {
    const el = ref.current
    if (!el || motionOff() || !el.getAnimations) return close()
    if (el.classList.contains('departing')) return
    el.classList.add('departing')
    const exit = el.getAnimations().find((a) => a.animationName?.startsWith('close-'))
    if (!exit) return close()
    exit.finished.then(
      () => {
        if (el === ref.current) close()
      },
      () => {
        if (el === ref.current) close()
      },
    )
  }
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
        dismiss()
      }}
      onClick={(e) => {
        if (e.target === ref.current) dismiss()
      }}
    >
      <section className="sheet">
        <div className="sheet-top">
          <h2>{title}</h2>
          <IconButton title="Закрыть" onClick={dismiss}>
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
        <Gallery
          x={x}
          first={x.first || 0}
          showSave={!yours && !task}
          detail
          onOpen={(first) => show('zoom', { item: x, first })}
        />
        <div className="work-copy">
          <InfoBlock x={x} />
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
  const work =
    id === 'design' ||
    entries[0]?.kind === 'work' ||
    (!entries.length && id !== 'client' && other(s.role) === 'design')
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
            <b>Выбери подборку</b>В «Заказах» ты дизайнер. Нажми «Портфолио», чтобы выбирать работы от
            имени заказчика.
          </p>
        </div>
        <div>
          <HandSwipeRight weight="duotone" />
          <p>
            <b>Решай свайпом</b>Влево, чтобы пропустить. Вправо, чтобы написать. На компьютере работают и
            стрелки клавиатуры. Смахни вверх, чтобы открыть подробности. Колесо мыши листает подборку без
            пропусков.
          </p>
        </div>
        <div>
          <Plus weight="bold" />
          <p>
            <b>Размести своё</b>Добавь работу или опиши заказ через плюс. Карточка появится в ленте другой
            роли.
          </p>
        </div>
        <div>
          <ChatsCircle weight="duotone" />
          <p>
            <b>Договорись в чате</b>После отклика в чате можно принять проект, завершить его и оставить
            отзыв.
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
async function photo(file, avatar, max = 1100) {
  if (file.size > 15 * 1024 * 1024 || !/^image\/(png|jpeg|webp|avif)$/i.test(file.type))
    throw Error('Выбери JPG, PNG, AVIF или WebP до 15 МБ.')
  const src = await createImageBitmap(file)
  const canvas = document.createElement('canvas'),
    ctx = canvas.getContext('2d')
  const limit = avatar ? 320 : max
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
  const gallery = form.gallery || []
  async function addExamples(e) {
    const files = [...e.target.files]
    e.target.value = ''
    if (!files.length) return
    if (files.length + gallery.length > 3)
      return error('Можно добавить ещё ' + (3 - gallery.length) + ' фото.')
    wait(true)
    error('')
    try {
      const images = []
      for (const file of files) images.push(await photo(file, false, 880))
      set((prev) => ({ ...prev, gallery: [...new Set([...(prev.gallery || []), ...images])] }))
    } catch (ex) {
      error(ex.name === 'Error' ? ex.message : 'Не удалось загрузить фото. Выбери другое.')
    } finally {
      wait(false)
    }
  }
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
    if (busy) return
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
        item ? 'Изменения сохранены' : designer ? 'Работа в ленте заказчика' : 'Заказ в ленте дизайнера',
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
            {(designer ? workCovers : jobCovers).map((url, i) => (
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
            <div className="extras">
              {gallery.map((url, i) => (
                <button
                  type="button"
                  aria-label={'Убрать фото ' + (i + 1)}
                  disabled={busy}
                  key={url}
                  onClick={() => set((prev) => ({ ...prev, gallery: gallery.filter((_, k) => k !== i) }))}
                >
                  <img alt="" src={url} />
                  <X weight="bold" />
                </button>
              ))}
              {gallery.length < 3 && (
                <label className="attach-input">
                  <Plus />
                  {gallery.length ? 'Ещё фото' : 'Добавить фото к обложке'}
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    disabled={busy}
                    onChange={addExamples}
                  />
                </label>
              )}
            </div>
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
                  designer ? 'Над чем ты работал и что получилось?' : 'Опиши задачу и ожидаемый результат'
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
  const { s, designer, send, close, go, toast } = useApp()
  const [price, setPrice] = useState(x.price ?? ''),
    [days, setDays] = useState(x.days ?? ''),
    [attach, setAttach] = useState('')
  const [image, setImage] = useState(''),
    [busy, wait] = useState(false),
    [error, setError] = useState('')
  const uploadReply = async (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    e.target.value = ''
    wait(true)
    setError('')
    try {
      setImage(await photo(f, false, 960))
      setAttach('')
    } catch (ex) {
      setError(ex.name === 'Error' ? ex.message : 'Не удалось открыть фото. Выбери другое.')
    } finally {
      wait(false)
    }
  }
  const entries = s.items.filter((e) => e.owner === s.role)
  const greeting = designer
    ? 'Привет! Могу взять проект «' + x.title + '» на этой неделе. Обсудим детали?'
    : 'Привет! Понравилась ваша работа. Хочу обсудить похожий проект. Когда вы свободны?'
  const [text, set] = useState(review ? '' : greeting),
    [score, rate] = useState(5)
  const title = review ? 'Оставить отзыв' : designer ? 'Откликнуться' : 'Предложить проект'
  const submit = (e) => {
    e.preventDefault()
    if (!text.trim() || busy) return
    const next = send({
      type: review ? 'review' : 'respond',
      text,
      id: x.id,
      stars: score,
      price: +price,
      days: +days,
      attachmentId: attach,
      image,
    })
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
        <div className="subject mini-title">
          <img alt="" src={(review ? x.item : x).cover} />
          <span>
            <b>{review ? x.item.title : x.title}</b>
            <small>
              {cash((review ? x.item : x).price)} · {duration((review ? x.item : x).days)}
            </small>
          </span>
        </div>
        {!review && (
          <>
            <div className="split">
              <label>
                {designer ? 'Моя цена, ₽' : 'Бюджет, ₽'}
                <input
                  required
                  type="number"
                  inputMode="numeric"
                  min="1"
                  max="99999999"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </label>
              <label>
                Срок в днях
                <input
                  required
                  type="number"
                  inputMode="numeric"
                  min="1"
                  max="365"
                  value={days}
                  onChange={(e) => setDays(e.target.value)}
                />
              </label>
            </div>
            {!image && !!entries.length && (
              <label>
                {designer ? 'Приложить работу из портфолио' : 'Приложить свой заказ'}
                <select
                  value={attach}
                  onChange={(e) => {
                    setAttach(e.target.value)
                    const job = entries.find((x) => x.id === e.target.value)
                    if (!designer) {
                      setPrice(job?.price ?? x.price)
                      setDays(job?.days ?? x.days)
                    }
                  }}
                >
                  <option value="">Без вложения</option>
                  {entries.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {!attach && (
              <div className="extras">
                {image ? (
                  <>
                    <button type="button" aria-label="Убрать вложение" onClick={() => setImage('')}>
                      <img alt="Вложение" src={image} />
                      <X weight="bold" />
                    </button>
                    <small>{designer ? 'Пример работы' : 'Референс'}</small>
                  </>
                ) : (
                  <label className="attach-input">
                    <Paperclip />
                    {busy ? 'Загрузка…' : designer ? 'Прикрепить пример работы' : 'Прикрепить референс'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      disabled={busy}
                      onChange={uploadReply}
                    />
                  </label>
                )}
              </div>
            )}
            {error && <span role="alert">{error}</span>}
          </>
        )}
        {review && (
          <div className="rating-bar">
            {[1, 2, 3, 4, 5].map((i) => (
              <IconButton
                key={i}
                title={'Оценка ' + i}
                aria-pressed={i === score}
                onClick={() => rate(i)}
              >
                <Star weight={i <= score ? 'fill' : 'regular'} />
              </IconButton>
            ))}
          </div>
        )}
        <label>
          {review ? 'Как прошла работа?' : designer ? 'Сообщение заказчику' : 'Сообщение дизайнеру'}
          <textarea
            rows="3"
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
        <div className="reply-info">
          <small>
            {review ? 'Отзыв сохранится в этом браузере.' : 'Демо · сообщение видно только здесь.'}
          </small>
          {!review && (
            <button type="button" className="textbtn" onClick={() => set(text ? '' : greeting)}>
              {text ? 'Очистить' : 'Вставить пример'}
            </button>
          )}
        </div>
        <button className="primary" disabled={!text.trim() || busy}>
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
  const { modal, close, choose, send, s, p, toast, go, setFilters } = useApp()
  if (!modal) return null
  const { name, data } = modal
  switch (name) {
    case 'create':
      return <PublishChoice />
    case 'publish':
      return <Edit item={data} />
    case 'profile':
      return <Edit profile />
    case 'help':
      return <Help />
    case 'filters':
      return <FilterForm />
    case 'zoom':
      return <Viewer {...data} />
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
              <button key={v} className="pick-role" onClick={() => (s.role === v ? close() : choose(v))}>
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
                  go('posts')
                  toast('Публикация удалена')
                },
              ]
            : [
                'Сбросить демо?',
                'Личные изменения обеих ролей, заявки и переписка будут удалены из этого браузера. Останутся только исходные примеры.',
                'Сбросить',
                () => {
                  send({ type: 'reset' })
                  setFilters({})
                  go('discover')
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
  const [light, setLight] = useState(() => {
    try {
      return localStorage.getItem('chloe.look') === 'light'
    } catch {
      return false
    }
  })
  const toggleTheme = () => setLight((a) => !a)
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = light ? 'light' : 'dark'
    document.querySelector('meta[name=theme-color]').content = light ? '#f7f5f4' : '#181314'
    try {
      localStorage.setItem('chloe.look', light ? 'light' : 'dark')
    } catch {}
  }, [light])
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
    page = Object.hasOwn(labels, route[0]) ? route[0] : 'discover'
  const toast = (txt) => {
    say(txt)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => say(''), 2300)
  }
  const close = () => dialog((old) => old?.back ?? null),
    show = (name, data) =>
      dialog((old) => ({
        name,
        data,
        back:
          ['zoom', 'person', 'task', 'detail', 'respond', 'delete'].includes(name) &&
          old &&
          old.name !== 'create'
            ? old
            : null,
      }))
  const live = useRef(s)
  const send = (action) => {
    const next = reduce(live.current, action)
    live.current = next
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
    dialog(null)
    setQ('')
    setRoute(to.split('/'))
    if (location.hash !== '#' + to) history.pushState(null, '', '#' + to)
    window.scrollTo(0, 0)
  }
  const choose = (role, destination = 'discover') => {
    send({ type: 'role', role })
    setFilters({})
    go(destination)
  }
  useEffect(() => {
    const navigation = () => {
      setRoute(path())
      dialog(null)
      setQ('')
      window.scrollTo(0, 0)
    }
    const reload = (e) => {
      if (e.key === 'chloe.look') setLight(e.newValue === 'light')
      if (e.key === key) {
        live.current = load()
        setState(live.current)
        dialog(null)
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
        light,
        toggleTheme,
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
      <div className={cx('shell', page === 'thread' && 'messaging', page === 'discover' && 'selecting')}>
        <Navigation />
        <main className={cx('body', 'page-' + page)} key={page === 'discover' ? page : page + s.role}>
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
