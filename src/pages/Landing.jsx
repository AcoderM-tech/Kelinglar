import { useEffect, useMemo, useRef, useState } from 'react'
import Builder from './Builder.jsx'
import { readBuilderSelection } from '../lib/builderDraft.js'
import './landing.css'
import { PRICES, FREE_DAYS, GUEST_LINK_PRICE } from '../config.js'
import { CEREMONIES, CEREMONY_ORDER } from '../data/ceremonies.js'
import { TEMPLATES } from '../templates/index.js'
import {
  gsap, img, isLite, reduceMotion, ScrollTrigger, SplitText, useIso, useSmoothScroll, useTilt,
} from '../components/fx.jsx'
import { findInvitation } from '../data/invitations.js'
import { MUSIC } from '../data/music.js'
import SiteHeader from '../components/SiteHeader.jsx'
import { FeatureShowcase, MusicShowcase } from '../components/Showcases.jsx'
import { ContactSection, LandingFooter } from '../components/ContactFooter.jsx'

const fmtPrice = n => n.toLocaleString('ru-RU').replace(/\s/g, ' ')
const priceLabel = n => (n ? `${fmtPrice(n)} so'm` : 'Bepul')
const TPL = Object.entries(TEMPLATES)

/* ------------------------------------------------------------------ */
/* realistic phone with a live invitation inside                       */
/* ------------------------------------------------------------------ */
function Phone({ src, title, className = '', eager = false, interactive = false, frameRef, onFrameLoad, children, poster }) {
  const wrap = useRef(null)
  // yengil rejimda jonli namuna faqat bosilganda yuklanadi
  const [tapped, setTapped] = useState(false)
  const deferred = poster && isLite() && !tapped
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
        {deferred && (
          <button type="button" className="kl-poster" onClick={() => setTapped(true)} aria-label="Jonli namunani ochish">
            {poster.img && <img src={img(poster.img, 600)} alt="" />}
            <span className="kl-poster-ring" aria-hidden="true" />
            <b>{poster.label}</b>
          </button>
        )}
        {load && src && !deferred && (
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
  const [msgs, setMsgs] = useState([{ ...TG[0], id: -2, time: '18:38' }, { ...TG[1], id: -1, time: '18:39' }])
  const [typing, setTyping] = useState(false)
  const [count, setCount] = useState({ yes: 1, people: 3 })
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
const FAQ = [
  ["Taklifnoma qancha vaqtda tayyor bo'ladi?", "Bir daqiqada. Shablonni tanlaysiz, ism, sana va joyni yozasiz — bepul taklifnoma darhol tayyor. Premium esa to'lov cheki tasdiqlangach (odatda 1 soat ichida) faollashadi."],
  ['Mehmonlar uni qanday ochadi?', "Siz havolani Telegram yoki SMS orqali yuborasiz. Mehmon bosadi va taklifnoma telefonda ochiladi, hech narsa o'rnatish shart emas."],
  ["Ma'lumotni keyin o'zgartirsa bo'ladimi?", "Premium'da — ha, kabinetingizdan: havola o'zgarmaydi, ichidagi ma'lumot yangilanadi."],
  ["O'zimizning musiqani qo'ysa bo'ladimi?", "Premium'da ro'yxatdagi kuylardan birini tanlaysiz yoki o'z qo'shig'ingizni yuklaysiz. Bepulda shablonning o'z musiqasi yangraydi."],
  ['Bepul tarifda nima cheklangan?', `Bepul taklifnoma ${FREE_DAYS} kun ochiq turadi, pastida "Namuna" belgisi bo'ladi, "kelaman" javoblari va tilaklar saqlanmaydi. Ro'yxatdan o'tish shart emas.`],
  ['Har mehmonga alohida taklifnoma qanday ishlaydi?', `Premium'da mehmonlar ro'yxatini kiritasiz — har biriga uning ismi yozilgan alohida havola tayyorlanadi. Har bir havola ${GUEST_LINK_PRICE.toLocaleString('ru-RU')} so'm. Ro'yxat bo'sh bo'lsa — bitta umumiy havola, qo'shimcha to'lovsiz.`],
  ["To'lov qanday?", "Premium uchun kartaga o'tkazma: chekni kabinetda yuklaysiz, tasdiqlangach taklifnoma ishga tushadi. Bepul tarifda to'lov yo'q."],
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
      {p.id === 'premium' && <p className="kl-price-note">Shaxsiy havolalar ixtiyoriy: ro‘yxat bo‘sh bo‘lsa, bitta umumiy havola.</p>}
      <a href="#yaratish" onClick={() => onPick(p.id)} className={`kl-cta ${p.featured ? '' : 'ghost'}`}>{p.cta}</a>
    </article>
  )
}

/* ------------------------------------------------------------------ */
/* template carousel: swipe / arrows / autoplay, independent of page scroll */
/* ------------------------------------------------------------------ */
function Showcase({ onUse }) {
  const sec = useRef(null), track = useRef(null)
  const [cer, setCer] = useState('all')          // marosim filtri
  const list = useMemo(() => (cer === 'all' ? TPL : TPL.filter(([, t]) => t.cer === cer)), [cer])
  const [active, setActive] = useState(0)
  const [live, setLive] = useState(-1)        // which phone has a live iframe
  const [inView, setInView] = useState(false)
  const paused = useRef(0)                    // timestamp until which autoplay waits
  const activeRef = useRef(0)
  const nRef = useRef(list.length)
  nRef.current = list.length
  const n = list.length

  const itemsOf = () => [...track.current.children]
  const goTo = (i, smooth = true) => {
    const el = itemsOf()[(i + nRef.current) % nRef.current], tr = track.current
    if (!el) return
    tr.scrollTo({ left: el.offsetLeft - (tr.clientWidth - el.clientWidth) / 2, behavior: smooth && !reduceMotion() ? 'smooth' : 'auto' })
  }
  const hold = (ms = 9000) => { paused.current = Date.now() + ms }

  // 3D coverflow look + active index, computed from the native scroll position
  const update = useRef(null)
  useEffect(() => {
    const tr = track.current
    let raf = 0
    update.current = () => {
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
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update.current) }
    tr.addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onScroll)
    update.current()
    return () => { tr.removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); cancelAnimationFrame(raf) }
  }, [])

  // filtr o'zgarsa — birinchi shablonga qaytamiz
  useEffect(() => {
    activeRef.current = 0; setActive(0)
    track.current.scrollTo({ left: 0, behavior: 'auto' })
    requestAnimationFrame(() => { goTo(0, false); update.current?.() })
  }, [cer]) // eslint-disable-line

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
      if (Date.now() < paused.current || document.hidden || nRef.current < 2) return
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
  }, [active, inView, cer])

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

  const cers = CEREMONY_ORDER.filter(c => TPL.some(([, t]) => t.cer === c))
  const [curKey, cur] = list[Math.min(active, n - 1)] || TPL[0]
  const curInv = findInvitation(cur.demo)
  const curMusic = curInv && MUSIC[curInv.music]
  return (
    <section ref={sec} className="kl-show" id="shablonlar" style={{ '--sb': cur.bg, '--si': cur.ink, '--sa': cur.accent }}
      onPointerDown={() => hold()} onKeyDown={() => hold()} onMouseEnter={() => hold(4000)}>
      <div className="kl-show-head">
        <p className="kl-show-idx"><b>{String(Math.min(active, n - 1) + 1).padStart(2, '0')}</b> / {n} · {cer === 'all' ? `${TPL.length} ta shablon, ${cers.length} ta marosim` : CEREMONIES[cer].label}</p>
        <ol className="kl-show-index" role="tablist" aria-label="Marosim">
          <li><button type="button" role="tab" aria-selected={cer === 'all'} className={cer === 'all' ? 'on' : ''} onClick={() => { hold(); setCer('all') }}>Hammasi<i>{TPL.length}</i></button></li>
          {cers.map(c => {
            const cnt = TPL.filter(([, t]) => t.cer === c).length
            return (
              <li key={c}><button type="button" role="tab" aria-selected={cer === c} className={cer === c ? 'on' : ''} onClick={() => { hold(); setCer(c) }}>
                {CEREMONIES[c].label}{cnt > 1 && <i>{cnt}</i>}
              </button></li>
            )
          })}
        </ol>
      </div>
      <div className="kl-show-stage">
        {n > 1 && <button type="button" className="kl-show-arrow prev" onClick={() => { hold(); goTo(active - 1) }} aria-label="Oldingi shablon">‹</button>}
        <div ref={track} className="kl-show-track" onTouchStart={() => hold()}>
          {list.map(([k, t], i) => {
            const isActive = i === active
            return (
              <a key={k} className={`kl-show-item ${isActive ? 'on' : ''}`} href={`/i/${t.demo}`} target="_blank" rel="noopener"
                onClick={(e) => { if (!isActive) { e.preventDefault(); hold(); goTo(i) } }}
                aria-label={isActive ? `${t.name} shablonini ochish` : `${t.name} shabloniga o'tish`}>
                <Phone className="kl-show-phone" title={`${t.name} shabloni`} eager>
                  <div className="kl-show-poster" style={{ background: t.bg, color: t.ink }}>
                    {(t.poster || findInvitation(t.demo)?.cover) && <img src={img(t.poster || findInvitation(t.demo).cover, 520)} alt="" loading="lazy" draggable={false} />}
                    <span><small>{CEREMONIES[t.cer]?.label || t.ceremony}</small>{t.name}</span>
                  </div>
                  {live === i && !isLite() && <iframe src={`/i/${t.demo}?preview=1`} title={`${t.name} shabloni`} tabIndex={-1} />}
                </Phone>
                <span className="kl-show-open">Ochish ↗</span>
              </a>
            )
          })}
        </div>
        {n > 1 && <button type="button" className="kl-show-arrow next" onClick={() => { hold(); goTo(active + 1) }} aria-label="Keyingi shablon">›</button>}
      </div>
      <div className="kl-show-dots" aria-hidden="true">{list.map(([k], i) => <i key={k} className={i === active ? 'on' : ''} />)}</div>
      <div className="kl-show-copy" key={`${cer}:${curKey}`}>
        <div>
          <p className="kl-show-cer">{CEREMONIES[cur.cer]?.label || cur.ceremony}</p>
          <h2 className="kl-show-name">{cur.name}</h2>
        </div>
        <div>
          <p className="kl-show-note">{cur.note}</p>
          <ul className="kl-show-tags">
            {cur.tags.map(t => <li key={t}>{t}</li>)}
            {curMusic && <li className="mus">♪ {curMusic.title}</li>}
          </ul>
          <div className="kl-row">
            <button type="button" className="kl-cta" onClick={() => onUse?.(curKey)} style={{ background: cur.accent, color: cur.bg }}>Shu shablon bilan yaratish</button>
            <a className="kl-cta ghost" href={`/i/${cur.demo}`} target="_blank" rel="noopener">Namunani ochish ↗</a>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
export default function Landing() {
  const root = useRef(null)
  // qoralama bo'lsa — konstruktor o'sha shablon/tarif/kuy bilan ochiladi (medialar tozalanib ketmasligi uchun)
  const [saved] = useState(readBuilderSelection)
  const [liveTpl, setLiveTpl] = useState(() => (TEMPLATES[saved.tpl] ? saved.tpl : 'muhr'))
  const [music, setMusic] = useState(() => (MUSIC[saved.music] ? saved.music : 'wedding-canon'))
  const [tariff, setTariff] = useState(() => (PRICES.some(p => p.id === saved.tariff) ? saved.tariff : 'premium'))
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
      /* steps: line draws with scroll */
      gsap.fromTo('.kl-steps-line i', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.kl-steps', start: 'top 70%', end: 'bottom 60%', scrub: true } })
      gsap.utils.toArray('.kl-step', el).forEach((s, i) => gsap.from(s, {
        y: 80, opacity: 0, duration: 1, delay: i * .08, ease: 'power3.out', scrollTrigger: { trigger: '.kl-steps', start: 'top 75%', once: true },
      }))
      gsap.utils.toArray('.kl-h2', el).forEach(h => {
        const s = SplitText.create(h, { type: 'lines,words', mask: 'lines' })
        gsap.from(s.words, { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: .03, scrollTrigger: { trigger: h, start: 'top 88%', once: true } })
      })
      gsap.utils.toArray('.kl-rv', el).forEach(n2 => gsap.from(n2, { y: 50, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: n2, start: 'top 90%', once: true } }))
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
    <div ref={root} className="kl" id="bosh-sahifa">
      <SiteHeader />

      {/* ---------------- hero ---------------- */}
      <section className="kl-hero">
        <div className="kl-hero-copy">
          <p className="kl-hero-kicker kl-antique"><i aria-hidden="true">❦</i>Ota-bobolarimiz odati bilan<i aria-hidden="true">❦</i></p>
          <h1>Eshigimiz ochiq, <em>dasturxonimiz yozuq</em> — faqat siz keling.</h1>
          <p className="kl-hero-sub">Qadimiy odat — zamonaviy libosda. Telefonda ochiladigan jonli taklifnoma: musiqa, xarita, teskari sanoq, “kelaman” tugmasi va tilaklar. Har bir javob to'g'ridan-to'g'ri Telegram'ingizga keladi.</p>
          <div className="kl-row kl-hero-cta">
            <a href="#yaratish" className="kl-cta big">Taklifnomani yaratish</a>
            <a href="#shablonlar" className="kl-cta ghost big">Shablonlarni ko'rish</a>
          </div>
        </div>
        <div className="kl-hero-stage">
          <div className="kl-float f1" aria-hidden="true"><span className="kl-wax"><img src="/images/kelinglar-wax-seal.png" alt="" /></span></div>
          <div className="kl-float f2" aria-hidden="true"><div className="kl-mini-card"><small>21 · 11 · 2026</small><b>Jasurbek &amp; Malika</b></div></div>
          <div className="kl-float f3" aria-hidden="true"><div className="kl-mini-rsvp"><span>✓</span>Anvar aka · Kelaman</div></div>
          <Phone src="/i/namuna-muhr?embed=1" title="Muhr shabloni — jonli namuna" eager interactive className="kl-hero-phone"
            poster={{ img: findInvitation('namuna-muhr').cover, label: 'Ochish uchun bosing' }} />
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

      <Showcase onUse={k => { setLiveTpl(k); document.getElementById('yaratish')?.scrollIntoView({ behavior: 'smooth' }) }} />

      {/* ---------------- how it works ---------------- */}
      <section className="kl-steps-sec" aria-labelledby="kl-steps-title">
        <div className="kl-steps-inner">
          <div className="kl-steps-intro">
            <p className="kl-kicker">Qanday ishlaydi</p>
            <h2 className="kl-h2" id="kl-steps-title">To‘rt qadam.<br /><em>Tez bitadi.</em></h2>
            <p className="kl-steps-lead">Taklifnomangizni tanlashdan uni yaqinlaringizga yuborishgacha bo‘lgan yo‘l.</p>
            <a className="kl-steps-cta" href="#yaratish">Yaratishni boshlash <span aria-hidden="true">↗</span></a>
            <div className="kl-steps-mark" aria-hidden="true"><img src="/images/kelinglar-wax-seal.png" alt="" /><span>Yaqinlarni yaqinlashtiramiz.</span></div>
          </div>
          <div className="kl-steps">
            <span className="kl-steps-line" aria-hidden="true"><i /></span>
            {[
              { icon: 'template', label: 'TANLASH', title: 'O‘zingizga mos shablon', description: 'Jonli namunalarni ko‘ring. Bayramingiz kayfiyatiga mos ko‘rinishni tanlang.', detail: 'Shablonlar', href: '#shablonlar' },
              { icon: 'details', label: 'TO‘LDIRISH', title: 'Faqat 5–6 ma’lumot', description: 'Ism, sana, vaqt va joy — matn, suratlar va bezaklar shablonda tayyor.', detail: 'Yaratish sahifasi', href: '#yaratish' },
              { icon: 'confirm', label: 'TAYYOR', title: 'Bir daqiqada', description: 'Bepul taklifnoma darhol tayyor. Premium — to‘lov cheki tasdiqlangach, kuy va shaxsiy havolalar bilan.', detail: 'Bepul yoki Premium' },
              { icon: 'share', label: 'ULASHISH', title: 'Havola yaqinlaringizga', description: 'Taklifnomani mehmonlarga yuboring. Ularning javoblari va tilaklari sizga yetib keladi.', detail: 'Bir havola — barchaga' },
            ].map(step => (
              <div className="kl-step" key={step.icon}>
                <span className="kl-step-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  {step.icon === 'template' && <><rect x="4" y="3" width="16" height="18" rx="1" /><path d="M8 8h8M8 12h8M8 16h5" /></>}
                  {step.icon === 'details' && <><path d="M4 20h16M6 16l11-11a2 2 0 0 1 3 3L9 19H6v-3Z" /><path d="m15 7 3 3" /></>}
                  {step.icon === 'confirm' && <><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>}
                  {step.icon === 'share' && <><path d="M5 12v8h14v-8M12 16V3m-4 4 4-4 4 4" /></>}
                </svg></span>
                <div className="kl-step-body"><span className="kl-step-label">{step.label}</span><h3>{step.title}</h3><p>{step.description}</p>{step.href ? <a href={step.href}>{step.detail} <span aria-hidden="true">↗</span></a> : <span className="kl-step-detail">{step.detail}</span>}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FeatureShowcase GuestDemo={TelegramMock} />
      <MusicShowcase chosen={music} setChosen={key => { setMusic(key); if (tariff === 'bepul') setTariff('premium') }} />

      {/* ---------------- pricing ---------------- */}
      <section className="kl-sec" id="narx">
        <p className="kl-kicker">Narxlar</p>
        <h2 className="kl-h2">Ikki tarif. <em>Ortiqcha hech narsa.</em></h2>
        <div className="kl-prices">{PRICES.map(p => <PriceCard key={p.id} p={p} onPick={setTariff} />)}</div>
      </section>

      <Builder tpl={liveTpl} setTpl={setLiveTpl} music={music} setMusic={setMusic} tariff={tariff} setTariff={setTariff} flow="landing" />

      <section className="kl-sec kl-faq-sec" id="savollar">
        <p className="kl-kicker">Savollar</p>
        <h2 className="kl-h2">Ko'p so'raladi</h2>
        <Faq />
      </section>

      {/* ---------------- contact ---------------- */}
      <ContactSection />
      <LandingFooter />
    </div>
  )
}
