import { useEffect, useRef, useState } from 'react'
import './landing.css'
import { PRICES, SITE } from '../config.js'
import { TEMPLATES } from '../templates/index.js'
import {
  FlipClock, HoldButton, MapCard, gsap, img, reduceMotion, ScrollTrigger, SplitText, useIso, useSmoothScroll, useTilt,
} from '../components/fx.jsx'
import { findInvitation } from '../data/invitations.js'
import { MUSIC } from '../data/music.js'
import Builder from './Builder.jsx'

const fmtPrice = n => n.toLocaleString('ru-RU').replace(/\s/g, ' ')
const priceLabel = n => (n ? `${fmtPrice(n)} so'm` : 'Bepul')
const TRACKS = Object.entries(MUSIC)
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
const TPL = Object.entries(TEMPLATES)
const DEMO_INV = {
  slug: 'landing-demo', names: ['Jasurbek', 'Malika'], eventLabel: "Nikoh to'yi", hosts: '', durationHours: 4,
  datetime: '2026-11-21T18:00', venue: { name: '"Gulshan" to\'yxonasi', address: 'Toshkent, Chilonzor tumani', lat: 41.2856, lng: 69.2034 },
}

/* ------------------------------------------------------------------ */
/* realistic phone with a live invitation inside                       */
/* ------------------------------------------------------------------ */
function Phone({ src, title, className = '', eager = false, interactive = false, frameRef, onFrameLoad, children }) {
  const wrap = useRef(null)
  const [load, setLoad] = useState(eager)
  const [scale, setScale] = useState(.7)
  useEffect(() => {
    const el = wrap.current
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / 390))
    ro.observe(el.querySelector('.kl-screen'))
    if (load) return () => ro.disconnect()
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setLoad(true); io.disconnect() } }, { rootMargin: '600px' })
    io.observe(el)
    return () => { ro.disconnect(); io.disconnect() }
  }, [load])
  return (
    <div ref={wrap} className={`kl-phone ${className}`}>
      <span className="kl-btn-side a" /><span className="kl-btn-side b" /><span className="kl-btn-side c" />
      <div className="kl-screen" style={{ '--s': scale }}>
        {load && src && (
          <iframe ref={frameRef} src={src} title={title} tabIndex={interactive ? 0 : -1} onLoad={onFrameLoad}
            style={{ pointerEvents: interactive ? 'auto' : 'none' }} />
        )}
        {children}
        <span className="kl-island" />
        <span className="kl-glass" />
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Telegram notification mock                                          */
/* ------------------------------------------------------------------ */
const TG = [
  { k: 'rsvp', who: 'Anvar aka', text: 'Kelaman · 3 kishi' },
  { k: 'wish', who: 'Nodira opa', text: "Bir yostiqqa bosh qo'yib qarishinglarni nasib etsin!" },
  { k: 'rsvp', who: 'Sinfdoshlar', text: 'Kelaman · 6 kishi' },
  { k: 'no', who: 'Dilshod', text: "Kela olmayman. Muborak bo'lsin!" },
  { k: 'rsvp', who: 'Malika opa', text: 'Kelaman · 2 kishi' },
  { k: 'wish', who: 'Jamshid', text: "Baxtli bo'linglar, do'stim!" },
]
const TG_TAG = { rsvp: 'Yangi javob', wish: 'Yangi tilak', no: 'Yangi javob' }

/** Telegram bot oynasi: "yozmoqda..." dan keyin xabar keladi, eski xabarlar yuqoriga suriladi. */
function TelegramMock() {
  const ref = useRef(null)
  const [msgs, setMsgs] = useState([])
  const [typing, setTyping] = useState(false)
  const [count, setCount] = useState({ yes: 0, people: 0 })
  useEffect(() => {
    let timers = [], i = 0, on = false
    const clear = () => { timers.forEach(clearTimeout); timers = [] }
    const next = () => {
      if (!on) return
      setTyping(true)
      timers.push(setTimeout(() => {
        const m = TG[i % TG.length]
        const id = i++
        const mins = 40 + id
        setTyping(false)
        setMsgs(list => [...list.slice(-3), { ...m, id, time: `18:${String(mins % 60).padStart(2, '0')}` }])
        if (m.k === 'rsvp') setCount(c => ({ yes: c.yes + 1, people: c.people + parseInt(m.text.match(/\d+/)?.[0] || 1, 10) }))
        timers.push(setTimeout(next, 1900))
      }, 1100))
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !on) { on = true; timers.push(setTimeout(next, 400)) }
      else if (!e.isIntersecting && on) { on = false; clear(); setTyping(false) }
    }, { threshold: .35 })
    io.observe(ref.current)
    return () => { io.disconnect(); clear() }
  }, [])
  return (
    <div ref={ref} className="kl-tg">
      <div className="kl-tg-head">
        <span className="kl-tg-ava">K</span>
        <div><b>Kelinglar bot</b><small className={typing ? 'typing' : ''}>{typing ? 'yozmoqda…' : 'bot'}</small></div>
        <span className="kl-tg-stat" aria-live="polite"><b>{count.people}</b> kishi keladi</span>
      </div>
      <div className="kl-tg-body">
        <div className="kl-tg-feed">
          {msgs.map((m) => (
            <div key={m.id} className={`kl-tg-msg ${m.k}`}>
              <span className="kl-tg-tag">{TG_TAG[m.k]}</span>
              <b>{m.who}</b>
              <span>{m.text}</span>
              <time>{m.time}</time>
            </div>
          ))}
          <div className={`kl-tg-typing ${typing ? 'on' : ''}`} aria-hidden="true"><i /><i /><i /></div>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* music picker: listen to every track and choose one                  */
/* ------------------------------------------------------------------ */
function MusicPicker({ chosen, setChosen }) {
  const audio = useRef(null)
  const [playing, setPlaying] = useState(null)
  const [t, setT] = useState(0)
  useEffect(() => {
    const a = new Audio(); a.preload = 'none'; audio.current = a
    const tick = () => setT(a.currentTime)
    const end = () => { setPlaying(null); setT(0) }
    a.addEventListener('timeupdate', tick); a.addEventListener('ended', end)
    // stop when the section scrolls far away
    return () => { a.pause(); a.removeEventListener('timeupdate', tick); a.removeEventListener('ended', end) }
  }, [])
  const toggle = (k) => {
    const a = audio.current
    if (playing === k) { a.pause(); setPlaying(null); return }
    a.src = `/music/${k}.mp3`; a.currentTime = 0; setT(0)
    a.play().then(() => setPlaying(k)).catch(() => setPlaying(null))
  }
  const seek = (k, e) => {
    if (playing !== k) return
    const r = e.currentTarget.getBoundingClientRect()
    audio.current.currentTime = ((e.clientX - r.left) / r.width) * (MUSIC[k].sec || 150)
  }
  const now = playing ? MUSIC[playing] : MUSIC[chosen]
  return (
    <div className="kl-mp">
      <div className={`kl-mp-deck ${playing ? 'spin' : ''}`} aria-hidden="true">
        <div className="kl-mp-plinth">
          <div className="kl-mp-platter"><div className="kl-mp-record"><span className="kl-mp-label"><b>{now.title}</b><small>{now.mood}</small></span></div></div>
          <div className="kl-mp-arm"><i /></div>
          <div className="kl-mp-knobs"><i /><i /></div>
        </div>
        <p className="kl-mp-now">{playing ? 'Hozir yangramoqda' : 'Tanlangan kuy'} · <b>{now.title}</b></p>
      </div>
      <ol className="kl-mp-list">
        {TRACKS.map(([k, m], i) => {
          const isOn = playing === k, isChosen = chosen === k
          const p = isOn ? Math.min(1, t / (m.sec || 150)) : 0
          return (
            <li key={k} className={`kl-mp-row ${isOn ? 'on' : ''} ${isChosen ? 'chosen' : ''}`}>
              <button type="button" className="kl-mp-play" onClick={() => toggle(k)} aria-label={isOn ? `${m.title} — to'xtatish` : `${m.title} — tinglash`}>
                {isOn ? <span className="kl-mp-eq"><i /><i /><i /><i /></span> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" /></svg>}
              </button>
              <div className="kl-mp-info">
                <b>{m.title}</b>
                <span><em className="kl-mp-t">{isOn ? mmss(t) : mmss(m.sec || 150)} · </em>{m.mood} · {m.author}</span>
                <div className="kl-mp-bar" onClick={(e) => seek(k, e)} role="presentation"><i style={{ transform: `scaleX(${p})` }} /></div>
              </div>
              <time>{isOn ? mmss(t) : mmss(m.sec || 150)}</time>
              <button type="button" className="kl-mp-pick" onClick={() => setChosen(k)} aria-pressed={isChosen}>
                {isChosen ? 'Tanlandi ✓' : 'Tanlash'}
              </button>
              <span className="kl-mp-n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

const FAQ = [
  ["Taklifnoma qancha vaqtda tayyor bo'ladi?", "Odatda bir kun ichida. Shoshilinch bo'lsa, buyurtmada yozing."],
  ['Mehmonlar uni qanday ochadi?', "Siz havolani Telegram yoki SMS orqali yuborasiz. Mehmon bosadi va taklifnoma telefonda ochiladi, hech narsa o'rnatish shart emas."],
  ["Ma'lumotni keyin o'zgartirsa bo'ladimi?", "Ha. Vaqt yoki manzil o'zgarsa yozing: havola o'zgarmaydi, ichidagi ma'lumot yangilanadi."],
  ["O'zimizning musiqani qo'ysa bo'ladimi?", "Standart tarifda 12 ta kuydan birini tanlaysiz, Premiumda o'z qo'shig'ingizni ham yuborishingiz mumkin. Mehmon taklifnomani ochganda u yangraydi."],
  ['Bepul tarifda nima cheklangan?', "Bepul taklifnomada musiqa, \"kelaman\" javoblari va tilaklar yo'q, pastida \"Kelinglar\" belgisi turadi va tadbirdan 7 kun keyin yopiladi. Istalgan payt pullik tarifga o'tkazish mumkin."],
  ["To'lov qanday?", "Kartaga o'tkazma. Chekni adminga yuborasiz, tasdiqlangach taklifnoma ishga tushadi. Bepul tarifda to'lov yo'q."],
]

function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <div className="kl-faq">
      {FAQ.map(([q, a], i) => (
        <div key={i} className={`kl-faq-item ${open === i ? 'open' : ''}`}>
          <button type="button" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
            <span>{q}</span><i aria-hidden="true" />
          </button>
          <div className="kl-faq-a"><div><p>{a}</p></div></div>
        </div>
      ))}
    </div>
  )
}

function PriceCard({ p, onPick }) {
  const ref = useTilt(5)
  return (
    <article ref={ref} className={`kl-price ${p.featured ? 'feat' : ''} ${p.price ? '' : 'free'}`}>
      {p.featured && <span className="kl-price-badge">Ko'p tanlanadi</span>}
      <h3>{p.name}</h3>
      <p className="kl-price-tag">{p.tagline}</p>
      <p className="kl-price-sum">
        {p.price ? <><b className="kl-price-n" data-to={p.price}>{fmtPrice(p.price)}</b> so'm</> : <b>Bepul</b>}
      </p>
      <ul>{p.features.map(x => <li key={x}>{x}</li>)}</ul>
      <a href="#yaratish" onClick={() => onPick(p.id)} className={`kl-cta ${p.featured ? '' : 'ghost'}`}>{p.cta}</a>
    </article>
  )
}

/* ------------------------------------------------------------------ */
/* template carousel: swipe / arrows / autoplay, independent of page scroll */
/* ------------------------------------------------------------------ */
function Showcase() {
  const sec = useRef(null), track = useRef(null)
  const [active, setActive] = useState(0)
  const [live, setLive] = useState(-1)        // which phone has a live iframe
  const [inView, setInView] = useState(false)
  const paused = useRef(0)                    // timestamp until which autoplay waits
  const activeRef = useRef(0)
  const n = TPL.length

  const itemsOf = () => [...track.current.children]
  const goTo = (i, smooth = true) => {
    const el = itemsOf()[(i + n) % n], tr = track.current
    if (!el) return
    tr.scrollTo({ left: el.offsetLeft - (tr.clientWidth - el.clientWidth) / 2, behavior: smooth && !reduceMotion() ? 'smooth' : 'auto' })
  }
  const hold = (ms = 9000) => { paused.current = Date.now() + ms }

  // 3D coverflow look + active index, computed from the native scroll position
  useEffect(() => {
    const tr = track.current
    let raf = 0
    const update = () => {
      raf = 0
      const mid = tr.scrollLeft + tr.clientWidth / 2
      let best = 0, bestD = 1e9
      itemsOf().forEach((it, i) => {
        const c = it.offsetLeft + it.clientWidth / 2
        const d = (c - mid) / it.clientWidth
        if (Math.abs(d) < bestD) { bestD = Math.abs(d); best = i }
        const a = Math.min(Math.abs(d), 2)
        it.style.transform = `perspective(1200px) rotateY(${Math.max(-25, Math.min(25, -d * 16))}deg) scale(${1 - a * .12})`
        it.style.opacity = String(1 - a * .3)
      })
      if (best !== activeRef.current) { activeRef.current = best; setActive(best) }
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    tr.addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onScroll)
    update()
    return () => { tr.removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); cancelAnimationFrame(raf) }
  }, [])

  // only when the section is on screen
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: .35 })
    io.observe(sec.current)
    return () => io.disconnect()
  }, [])

  // autoplay: next template every 6s, waits while the guest interacts
  useEffect(() => {
    if (!inView || reduceMotion()) return
    const id = setInterval(() => {
      if (Date.now() < paused.current || document.hidden) return
      goTo(activeRef.current + 1)
    }, 6000)
    return () => clearInterval(id)
  }, [inView]) // eslint-disable-line

  // a single live iframe, mounted only after the phone has been centred for a moment
  useEffect(() => {
    setLive(-1)
    if (!inView) return
    const t = setTimeout(() => setLive(active), 900)
    return () => clearTimeout(t)
  }, [active, inView])

  // mouse drag on desktop (touch uses native swipe)
  useEffect(() => {
    const tr = track.current
    let down = null, moved = false
    const pd = (e) => { if (e.pointerType !== 'mouse') return; down = { x: e.clientX, l: tr.scrollLeft }; moved = false; tr.classList.add('drag') }
    const pm = (e) => { if (!down) return; const dx = e.clientX - down.x; if (Math.abs(dx) > 4) moved = true; tr.scrollLeft = down.l - dx }
    const pu = () => { if (!down) return; down = null; tr.classList.remove('drag'); goTo(activeRef.current) }
    const click = (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false } }
    tr.addEventListener('pointerdown', pd); addEventListener('pointermove', pm); addEventListener('pointerup', pu)
    tr.addEventListener('click', click, true)
    return () => { tr.removeEventListener('pointerdown', pd); removeEventListener('pointermove', pm); removeEventListener('pointerup', pu); tr.removeEventListener('click', click, true) }
  }, []) // eslint-disable-line

  // keep the active chip visible
  useEffect(() => {
    const row = sec.current.querySelector('.kl-show-index'), on = row?.children[active]
    if (row && on) row.scrollTo({ left: on.offsetLeft - row.clientWidth / 2 + on.clientWidth / 2, behavior: 'smooth' })
  }, [active])

  const cur = TPL[active][1]
  const curInv = findInvitation(cur.demo)
  const curMusic = curInv && MUSIC[curInv.music]
  return (
    <section ref={sec} className="kl-show" id="shablonlar" style={{ '--sb': cur.bg, '--si': cur.ink, '--sa': cur.accent }}
      onPointerDown={() => hold()} onKeyDown={() => hold()} onMouseEnter={() => hold(4000)}>
      <div className="kl-show-head">
        <p className="kl-show-idx"><b>{String(active + 1).padStart(2, '0')}</b> / {n} · Har marosimga o'z shabloni</p>
        <ol className="kl-show-index">
          {TPL.map(([k, t], i) => (
            <li key={k}><button type="button" className={i === active ? 'on' : ''} onClick={() => { hold(); goTo(i) }}>{t.ceremony}</button></li>
          ))}
        </ol>
      </div>
      <div className="kl-show-stage">
        <button type="button" className="kl-show-arrow prev" onClick={() => { hold(); goTo(active - 1) }} aria-label="Oldingi shablon">‹</button>
        <div ref={track} className="kl-show-track" onTouchStart={() => hold()}>
          {TPL.map(([k, t], i) => {
            const demo = findInvitation(t.demo)
            const isActive = i === active
            return (
              <a key={k} className={`kl-show-item ${isActive ? 'on' : ''}`} href={`/i/${t.demo}`} target="_blank" rel="noopener"
                onClick={(e) => { if (!isActive) { e.preventDefault(); hold(); goTo(i) } }}
                aria-label={isActive ? `${t.name} shablonini ochish` : `${t.name} shabloniga o'tish`}>
                <Phone className="kl-show-phone" title={`${t.name} shabloni`} eager>
                  <div className="kl-show-poster" style={{ background: t.bg, color: t.ink }}>
                    {demo?.cover && <img src={img(demo.cover, 520)} alt="" loading="lazy" draggable={false} />}
                    <span><small>{t.ceremony}</small>{t.name}</span>
                  </div>
                  {live === i && <iframe src={`/i/${t.demo}?preview=1`} title={`${t.name} shabloni`} tabIndex={-1} />}
                </Phone>
                <span className="kl-show-open">Ochish ↗</span>
              </a>
            )
          })}
        </div>
        <button type="button" className="kl-show-arrow next" onClick={() => { hold(); goTo(active + 1) }} aria-label="Keyingi shablon">›</button>
      </div>
      <div className="kl-show-dots" aria-hidden="true">{TPL.map(([k], i) => <i key={k} className={i === active ? 'on' : ''} />)}</div>
      <div className="kl-show-copy" key={active}>
        <div>
          <p className="kl-show-cer">{cur.ceremony}</p>
          <h2 className="kl-show-name">{cur.name}</h2>
        </div>
        <div>
          <p className="kl-show-note">{cur.note}</p>
          <ul className="kl-show-tags">
            {cur.tags.map(t => <li key={t}>{t}</li>)}
            {curMusic && <li className="mus">♪ {curMusic.title}</li>}
          </ul>
          <a className="kl-cta" href={`/i/${cur.demo}`} target="_blank" rel="noopener" style={{ background: cur.accent, color: cur.bg }}>To'liq namunani ochish ↗</a>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
export default function Landing() {
  const root = useRef(null)
  const [liveTpl, setLiveTpl] = useState('muhr')
  const [music, setMusic] = useState('wedding-canon')
  const [tariff, setTariff] = useState('standart')
  useSmoothScroll(true)

  useEffect(() => { document.title = 'Kelinglar — ochilganda hayratga soladigan taklifnomalar' }, [])

  useIso(() => {
    const el = root.current
    const ctx = gsap.context(() => {
      if (reduceMotion()) return
      /* hero */
      document.fonts.ready.then(() => ctx.add(() => {
        const s = SplitText.create('.kl-hero h1', { type: 'lines,words', mask: 'lines' })
        gsap.from(s.words, { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: .035, delay: .15 })
      }))
      gsap.from('.kl-hero-sub, .kl-hero .kl-row, .kl-hero-kicker', { y: 30, opacity: 0, duration: 1, stagger: .1, delay: .6, ease: 'power3.out' })
      gsap.from('.kl-hero-stage', { y: 140, rotationX: 28, opacity: 0, duration: 1.6, delay: .3, ease: 'expo.out', transformPerspective: 1200 })
      gsap.from('.kl-float', { scale: 0, rotation: -30, duration: 1.2, stagger: .12, delay: .9, ease: 'back.out(1.8)' })
      gsap.to('.kl-hero-stage', { yPercent: -12, ease: 'none', scrollTrigger: { trigger: '.kl-hero', start: 'top top', end: 'bottom top', scrub: true } })

      /* marquee of event names */
      gsap.to('.kl-marquee-track', { xPercent: -50, ease: 'none', duration: 30, repeat: -1 })

      /* pricing: cards rise one by one, prices count up */
      gsap.from('.kl-price', { y: 80, opacity: 0, duration: 1, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: '.kl-prices', start: 'top 82%', once: true } })
      gsap.utils.toArray('.kl-price-n', el).forEach(nEl => {
        const to = +nEl.dataset.to, o = { v: 0 }
        gsap.to(o, { v: to, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: nEl, start: 'top 90%', once: true },
          onUpdate: () => { nEl.textContent = fmtPrice(Math.round(o.v / 1000) * 1000) } })
      })
      /* music section */
      gsap.from('.kl-mp-row', { x: 40, opacity: 0, duration: .8, stagger: .05, ease: 'power3.out', scrollTrigger: { trigger: '.kl-mp-list', start: 'top 85%', once: true } })

      /* steps: line draws with scroll */
      gsap.fromTo('.kl-steps-line i', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.kl-steps', start: 'top 70%', end: 'bottom 60%', scrub: true } })
      gsap.utils.toArray('.kl-step', el).forEach((s, i) => gsap.from(s, {
        y: 80, opacity: 0, duration: 1, delay: i * .08, ease: 'power3.out', scrollTrigger: { trigger: '.kl-steps', start: 'top 75%', once: true },
      }))
      /* bento cards rise */
      gsap.utils.toArray('.kl-bento > *', el).forEach((c, i) => gsap.from(c, {
        y: 90, opacity: 0, rotation: i % 2 ? 2 : -2, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 90%', once: true },
      }))
      gsap.utils.toArray('.kl-h2', el).forEach(h => {
        const s = SplitText.create(h, { type: 'lines,words', mask: 'lines' })
        gsap.from(s.words, { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: .03, scrollTrigger: { trigger: h, start: 'top 88%', once: true } })
      })
      gsap.utils.toArray('.kl-rv', el).forEach(n2 => gsap.from(n2, { y: 50, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: n2, start: 'top 90%', once: true } }))
      /* giant footer word */
      const fw = SplitText.create('.kl-foot-word', { type: 'chars' })
      gsap.from(fw.chars, { yPercent: 100, stagger: .05, ease: 'none', scrollTrigger: { trigger: '.kl-foot', start: 'top bottom', end: 'bottom bottom', scrub: true } })
    }, el)
    const t = setTimeout(() => ScrollTrigger.refresh(), 600)
    return () => { clearTimeout(t); ctx.revert() }
  }, [])

  // mouse parallax for floating pieces in the hero
  useEffect(() => {
    if (reduceMotion() || matchMedia('(hover: none)').matches) return
    const items = [...document.querySelectorAll('.kl-float')]
    const qs = items.map(it => [gsap.quickTo(it, 'x', { duration: .8, ease: 'power3' }), gsap.quickTo(it, 'y', { duration: .8, ease: 'power3' })])
    const move = (e) => {
      const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5
      qs.forEach(([qx, qy], i) => { const d = (i + 1) * 14; qx(x * d); qy(y * d) })
    }
    addEventListener('pointermove', move)
    return () => removeEventListener('pointermove', move)
  }, [])

  return (
    <div ref={root} className="kl">
      <header className="kl-nav">
        <a href="/" className="kl-logo" aria-label="Kelinglar bosh sahifa"><i>k</i>elinglar</a>
        <nav>
          <a href="#shablonlar">Shablonlar</a>
          <a href="#yaratish">Yaratish</a>
          <a href="#kuylar">Kuylar</a>
          <a href="#narx">Narxlar</a>
        </nav>
        <a href="#yaratish" className="kl-cta sm">Yaratish</a>
      </header>

      {/* ---------------- hero ---------------- */}
      <section className="kl-hero">
        <div className="kl-hero-copy">
          <p className="kl-hero-kicker"><span className="dot" />Elektron taklifnomalar · 10 ta marosim, 12 ta kuy</p>
          <h1>Mehmon havolani bosadi — <em>muhr sinadi,</em> maktub ochiladi.</h1>
          <p className="kl-hero-sub">Telefonda ochiladigan jonli taklifnoma: musiqa, xarita, teskari sanoq, “kelaman” tugmasi va tilaklar. Har bir javob to'g'ridan-to'g'ri Telegram'ingizga keladi.</p>
          <div className="kl-row">
            <a href="#yaratish" className="kl-cta big">Taklifnomani yaratish</a>
            <a href="#shablonlar" className="kl-cta ghost big">Shablonlarni ko'rish</a>
          </div>
        </div>
        <div className="kl-hero-stage">
          <div className="kl-float f1" aria-hidden="true"><span className="kl-wax">JM</span></div>
          <div className="kl-float f2" aria-hidden="true"><div className="kl-mini-card"><small>21 · 11 · 2026</small><b>Jasurbek &amp; Malika</b></div></div>
          <div className="kl-float f3" aria-hidden="true"><div className="kl-mini-rsvp"><span>✓</span>Anvar aka · Kelaman</div></div>
          <Phone src="/i/namuna-muhr?embed=1" title="Muhr shabloni — jonli namuna" eager interactive className="kl-hero-phone" />
          <p className="kl-try"><svg viewBox="0 0 40 24" aria-hidden="true"><path d="M2 20 C 12 4, 26 2, 36 10 M30 4 l6 6 -8 3" /></svg>Muhrni bosib ko'ring</p>
        </div>
      </section>

      <div className="kl-marquee" aria-hidden="true">
        <div className="kl-marquee-track">
          {Array.from({ length: 2 }).map((_, k) => (
            <span key={k}>Nikoh to'yi <i>✦</i> Fotiha <i>✦</i> Nahor oshi <i>✦</i> Qiz bazmi <i>✦</i> Beshik to'y <i>✦</i> Sunnat to'y <i>✦</i> Tug'ilgan kun <i>✦</i> Yubiley <i>✦</i> Iftorlik <i>✦</i> Bitiruv kechasi <i>✦</i> </span>
          ))}
        </div>
      </div>

      <Showcase />

      {/* ---------------- how it works ---------------- */}
      <section className="kl-sec kl-steps-sec">
        <p className="kl-kicker">Qanday ishlaydi</p>
        <h2 className="kl-h2">To'rt qadam. <em>Bir kun.</em></h2>
        <div className="kl-steps">
          <span className="kl-steps-line" aria-hidden="true"><i /></span>
          {[
            ['Shablon tanlaysiz', "Yuqoridagi namunalardan birini. Yoqqanini telefonda ochib ko'ring."],
            ["Ma'lumot yuborasiz", 'Ismlar, sana, manzil, musiqa. Telegram orqali, bir xabarda.'],
            ["To'lov cheki", "Kartaga o'tkazasiz, chekni yuborasiz. Admin tasdiqlaydi."],
            ['Havola tayyor', "Mehmonlarga tarqatasiz. Javoblar va tilaklar Telegram'ingizga keladi."],
          ].map(([h, p], i) => (
            <div className="kl-step" key={h}>
              <span className="kl-step-n">{i + 1}</span>
              <h3>{h}</h3>
              <p>{p}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------- bento of real components ---------------- */}
      <section className="kl-sec">
        <p className="kl-kicker">Ichida nima bor</p>
        <h2 className="kl-h2">Bular rasm emas. <em>Bosib, surib ko'ring.</em></h2>
        <div className="kl-bento">
          <article className="kl-b kl-b-tg">
            <div className="kl-b-copy"><h3>Javoblar Telegram'ga</h3><p>Kim keladi, necha kishi, kim tilak qoldirdi — hammasi botga darhol keladi.</p></div>
            <TelegramMock />
          </article>
          <article className="kl-b kl-b-hold">
            <div className="kl-b-copy"><h3>“Kelaman” tugmasi</h3><p>Bosib turing. Mehmon javobini xuddi shunday tasdiqlaydi.</p></div>
            <HoldButton label="Kelaman" hint="Bosib turing" colors={['#c2263d', '#c8a165', '#17131a', '#f6f1ea']} />
          </article>
          <article className="kl-b kl-b-clock">
            <div className="kl-b-copy"><h3>Teskari sanoq</h3><p>To'ygacha qolgan vaqt har soniyada varaqlanadi.</p></div>
            <FlipClock datetime={DEMO_INV.datetime} />
          </article>
          <article className="kl-b kl-b-map">
            <div className="kl-b-copy"><h3>Xarita va kalendar</h3><p>Bir bosishda Yandex yoki Google xaritada yo'l. Kalendarga eslatma bilan qo'shiladi.</p></div>
            <MapCard inv={DEMO_INV} />
          </article>
          <article className="kl-b kl-b-music">
            <div className="kl-b-vinyl" aria-hidden="true"><span /></div>
            <div className="kl-b-copy"><h3>O'z musiqangiz</h3><p>Taklifnoma ochilganda siz tanlagan qo'shiq yangraydi.</p></div>
          </article>
        </div>
      </section>

      {/* ---------------- music ---------------- */}
      <section className="kl-sec kl-music-sec" id="kuylar">
        <p className="kl-kicker">Kuy tanlang</p>
        <h2 className="kl-h2">Taklifnoma ochilganda <em>shu kuy yangraydi.</em></h2>
        <p className="kl-sec-sub kl-rv">12 ta kuy — klassik to'y kuylaridan allagacha. Tinglab ko'ring va tanlang, buyurtmaga o'zi qo'shiladi. Premium tarifda o'z qo'shig'ingizni ham yuborishingiz mumkin.</p>
        <MusicPicker chosen={music} setChosen={(k) => { setMusic(k); if (tariff === 'bepul') setTariff('standart') }} />
      </section>

      {/* ---------------- pricing ---------------- */}
      <section className="kl-sec" id="narx">
        <p className="kl-kicker">Narxlar</p>
        <h2 className="kl-h2">Bepul boshlang. <em>Kerak bo'lsa kengaytiring.</em></h2>
        <div className="kl-prices">{PRICES.map(p => <PriceCard key={p.id} p={p} onPick={setTariff} />)}</div>
      </section>

      <Builder tpl={liveTpl} setTpl={setLiveTpl} music={music} setMusic={setMusic} tariff={tariff} setTariff={setTariff} />

      <section className="kl-sec kl-faq-sec">
        <p className="kl-kicker">Savollar</p>
        <h2 className="kl-h2">Ko'p so'raladi</h2>
        <Faq />
      </section>

      <footer className="kl-foot">
        <p className="kl-foot-word" aria-hidden="true">kelinglar</p>
        <div className="kl-foot-row">
          <span>© {new Date().getFullYear()} {SITE.name}</span>
          <a href={`https://t.me/${SITE.adminTelegram}`} target="_blank" rel="noopener">Telegram</a>
          <span>{SITE.adminPhone}</span>
        </div>
      </footer>
    </div>
  )
}
