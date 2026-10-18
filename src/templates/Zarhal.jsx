import { useEffect, useMemo, useRef, useState } from 'react'
import './zarhal.css'
import { formatDate } from '../lib/date.js'
import { SAMPLE_WISHES } from '../data/invitations.js'
import {
  CalendarButton, Grain, InviteCredit, MapCard, Photo, Rsvp, ScrubText, WishStack,
  gfonts, gsap, img, isLite, reduceMotion, ScrollTrigger, SplitText, useFonts, useGateState, useIso, useMusic, useSmoothScroll,
} from '../components/fx.jsx'

/*
 * Zarhal — "Art Deco grand palace".
 * Gate: tall gold-framed lacquer doors swing open, light floods out of the ballroom.
 * Hero: a gold sunburst fans out behind the names inside a stepped Deco frame.
 * Signatures: arched "palace night" triptych · champagne tower with rising bubbles ·
 * a gold invitation card that flips in 3D to reveal the date.
 * Data used: names, hosts, greeting, message, eventLabel, datetime, venue, music, features.
 */

const FONTS = gfonts(
  'Poiret+One',
  'Josefin+Sans:wght@300;400;600',
  'Cormorant+Garamond:ital,wght@0,400;0,500;1,400;1,500',
)

const U = (id) => `https://images.unsplash.com/photo-${id}`
// Unsplash (bepul litsenziya) — har biri tekshirilgan
const P = {
  ballroom: U('1780593116478-c46838f86523'), // chandeliers + white tables
  hall: U('1712314947761-a8d718bd8c32'), // banquet hall with chandeliers
  stage: U('1785336872875-0a1657d58eb3'), // stage, white flowers, chandeliers
  chandelier: U('1783765177862-a43cd2b344ca'), // gold & crystal chandelier glowing
  chandelier2: U('1556494403-f90163a73c21'), // gold crystal chandelier
  chandeliers: U('1764175744270-d013537100b0'), // golden chandeliers, grand interior
  coupes: U('1780432478362-96fac052084a'), // coupes with gold rims, stacked
  tower: U('1780435167958-184d3f2cb7aa'), // champagne pyramid, golden liquid
  candles: U('1718463384055-738905bdd16e'), // long table with candles
  couple: U('1535428245347-3ab06a1b100a'), // bride behind groom in tuxedo
  couple2: U('1785338004997-71a10f4fde04'), // groom in tuxedo with flowers
  marble: U('1738664926458-d8ca7f56549f'), // black & gold marble
}

const pad = (n) => String(n).padStart(2, '0')

function left(target) {
  const ms = Math.max(0, target - Date.now())
  return { done: ms === 0, d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60 }
}

/* --------------------------- ornaments --------------------------- */

/** Sunburst: thin gold rays radiating from the centre (viewBox centred on 0,0). */
function Sunburst({ className = '', rays = 48 }) {
  const items = useMemo(() => Array.from({ length: rays }, (_, i) => {
    const a = (i / rays) * Math.PI * 2
    const w = (i % 2 ? 0.0035 : 0.0075) * Math.PI
    const r0 = 8, r1 = i % 2 ? 128 : 150
    const p = (ang, r) => `${(Math.cos(ang) * r).toFixed(2)},${(Math.sin(ang) * r).toFixed(2)}`
    return { d: `M${p(a - w * 0.3, r0)} L${p(a - w, r1)} L${p(a + w, r1)} L${p(a + w * 0.3, r0)}Z`, alt: i % 2 }
  }), [rays])
  return (
    <svg className={`zh-sun ${className}`} viewBox="-150 -150 300 300" aria-hidden="true">
      <defs>
        <linearGradient id="zhRay" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff1b8" />
          <stop offset=".45" stopColor="#d4af37" />
          <stop offset="1" stopColor="#7d5c17" />
        </linearGradient>
      </defs>
      <g className="zh-sun-rays">
        {items.map((r, i) => <path key={i} d={r.d} className={`zh-ray ${r.alt ? 'alt' : ''}`} fill="url(#zhRay)" />)}
      </g>
    </svg>
  )
}

/** Deco fan (half sunburst with arcs) — section crown. */
function Fan({ className = '' }) {
  const lines = Array.from({ length: 13 }, (_, i) => {
    const a = Math.PI + (i / 12) * Math.PI
    return <line key={i} x1="0" y1="0" x2={(Math.cos(a) * 46).toFixed(2)} y2={(Math.sin(a) * 46).toFixed(2)} />
  })
  return (
    <svg className={`zh-fan ${className}`} viewBox="-60 -52 120 56" aria-hidden="true">
      <g>{lines}</g>
      <path d="M-50 0 A50 50 0 0 1 50 0" />
      <path d="M-34 0 A34 34 0 0 1 34 0" />
      <path d="M-18 0 A18 18 0 0 1 18 0" />
      <line x1="-60" y1="0" x2="60" y2="0" />
    </svg>
  )
}

/** Stepped Deco corner (top-left orientation; rotate via CSS). */
function Corner({ className = '' }) {
  return (
    <svg className={`zh-corner ${className}`} viewBox="0 0 60 60" aria-hidden="true">
      <path d="M2 58 V2 H58" />
      <path d="M8 58 V14 H14 V8 H58" />
      <path d="M14 58 V22 H22 V14 H58" />
      <rect x="18" y="18" width="5" height="5" transform="rotate(45 20.5 20.5)" />
    </svg>
  )
}

/** Chevron divider ‹‹ ◆ ›› */
function Chevrons({ className = '' }) {
  return (
    <svg className={`zh-chev ${className}`} viewBox="0 0 220 20" aria-hidden="true">
      <line x1="0" y1="10" x2="80" y2="10" />
      <path d="M84 4 L90 10 L84 16 M92 4 L98 10 L92 16" />
      <rect x="104" y="4" width="12" height="12" transform="rotate(45 110 10)" />
      <path d="M136 4 L130 10 L136 16 M128 4 L122 10 L128 16" />
      <line x1="140" y1="10" x2="220" y2="10" />
    </svg>
  )
}

/** One lacquered door panel with gold inlay (pure SVG, aspect-safe). */
function DoorInlay() {
  return (
    <svg className="zh-door-inlay" viewBox="0 0 200 520" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <rect x="14" y="14" width="172" height="492" />
      <rect x="24" y="24" width="152" height="472" />
      <path d="M24 200 H176" />
      <path d="M100 200 m-70 0 a70 70 0 0 1 140 0" />
      {Array.from({ length: 9 }, (_, i) => {
        const a = Math.PI + ((i + 1) / 10) * Math.PI
        return <line key={i} x1="100" y1="200" x2={(100 + Math.cos(a) * 70).toFixed(1)} y2={(200 + Math.sin(a) * 70).toFixed(1)} />
      })}
      <path d="M100 200 m-36 0 a36 36 0 0 1 72 0" />
      <path d="M44 250 H156 V476 H44 Z" />
      <path d="M56 262 H144 V464 H56 Z" />
      <path d="M100 280 L130 362 L100 444 L70 362 Z" />
      <path d="M100 312 L116 362 L100 412 L84 362 Z" />
      <path d="M44 120 L100 60 L156 120" />
      <path d="M58 120 L100 76 L142 120" />
    </svg>
  )
}

/* ------------------------- name fitting ------------------------- */
function fitNames(scope) {
  const els = scope?.querySelectorAll('.zh-name') || []
  els.forEach((el) => {
    el.style.fontSize = ''
    const max = el.parentElement.clientWidth * 0.94
    const w = el.scrollWidth
    if (w > max) el.style.fontSize = `${(parseFloat(getComputedStyle(el).fontSize) * max) / w}px`
  })
}

/* ------------------------- countdown ------------------------- */
function DecoClock({ datetime }) {
  const [y, mo, d] = datetime.split('T')[0].split('-').map(Number)
  const [hh, mm] = (datetime.split('T')[1] || '00:00').split(':').map(Number)
  const target = Date.UTC(y, mo - 1, d, hh - 5, mm)
  const [t, setT] = useState(() => left(target))
  useEffect(() => { const id = setInterval(() => setT(left(target)), 1000); return () => clearInterval(id) }, [target])
  if (t.done) return <p className="zh-clock-done">Tantana bo'lib o'tdi. Tashrifingiz uchun rahmat!</p>
  const units = [[t.d, 'kun'], [t.h, 'soat'], [t.m, 'daqiqa'], [t.s, 'soniya']]
  return (
    <div className="zh-clock" role="timer" aria-label={`${t.d} kun ${t.h} soat ${t.m} daqiqa qoldi`}>
      {units.map(([v, l]) => (
        <div className="zh-clock-u" key={l}>
          <b>{pad(v)}</b>
          <span>{l}</span>
        </div>
      ))}
    </div>
  )
}

/* ------------------------- music ------------------------- */
function MusicMedal({ music, show }) {
  if (!music.has) return null
  return (
    <button type="button" className={`zh-music ${music.playing ? 'on' : ''} ${show ? 'show' : ''}`} onClick={music.toggle}
      aria-label={music.playing ? "Musiqani to'xtatish" : 'Musiqani yoqish'}>
      <span className="zh-music-ring" aria-hidden="true" />
      <span className="zh-music-bars" aria-hidden="true"><i /><i /><i /><i /></span>
    </button>
  )
}

/* ------------------------- bubbles ------------------------- */
function Bubbles() {
  const list = useMemo(() => {
    if (typeof window === 'undefined' || reduceMotion()) return []
    let a = 7
    const r = () => { a = (a * 16807) % 2147483647; return a / 2147483647 }
    return Array.from({ length: isLite() ? 7 : 18 }, () => ({
      x: 6 + r() * 88, s: 3 + r() * 7, d: 5 + r() * 7, delay: -r() * 10, sway: (r() - 0.5) * 40,
    }))
  }, [])
  return (
    <div className="zh-bubbles" aria-hidden="true">
      {list.map((b, i) => (
        <i key={i} style={{ left: `${b.x}%`, width: b.s, height: b.s, animationDuration: `${b.d}s`, animationDelay: `${b.delay}s`, '--sway': `${b.sway}px` }} />
      ))}
    </div>
  )
}

/* ================================================================== */
export default function Zarhal({ inv, preview = false, embed = false }) {
  useFonts(FONTS)
  const root = useRef(null)
  const gate = useRef(null)
  const busy = useRef(false)
  const [open, setOpen] = useGateState(preview)
  const [gateOn, setGateOn] = useState(!preview)
  const music = useMusic(inv.music, embed)
  useSmoothScroll(open && !embed)

  const f = formatDate(inv.datetime)
  const [a, b] = inv.names
  const initials = inv.names.map(n => (n || '').trim()[0] || '').filter(Boolean)
  const namesKey = inv.names.join('|')
  const features = inv.features || {}
  const showRsvp = features.rsvp !== false
  const showWishes = features.wishes !== false
  const dateLine = `${f.dd}.${f.mm}.${f.year}`

  const vars = {
    '--zh-marble': `url(${img(P.marble, 1600)})`,
  }

  /* ---------------- gate: the doors ---------------- */
  const openGate = () => {
    if (busy.current) return
    busy.current = true
    music.play()
    const el = gate.current
    if (!el || reduceMotion()) { setOpen(true); setGateOn(false); return }
    const q = gsap.utils.selector(el)
    const tl = gsap.timeline({ defaults: { ease: 'power3.inOut' } })
    tl.to(q('.zh-g-medal'), { scale: 1.12, duration: 0.25, ease: 'power2.out' }, 0)
      .to(q('.zh-g-medal'), { scale: 0.6, autoAlpha: 0, duration: 0.45, ease: 'power2.in' }, 0.25)
      .to(q('.zh-g-top, .zh-g-hint, .zh-g-for'), { autoAlpha: 0, y: 10, duration: 0.45, stagger: 0.04 }, 0.1)
      .to(q('.zh-door.l'), { rotationY: -108, duration: 1.7, ease: 'power3.inOut' }, 0.45)
      .to(q('.zh-door.r'), { rotationY: 108, duration: 1.7, ease: 'power3.inOut' }, 0.45)
      .fromTo(q('.zh-g-light'), { opacity: 0, scaleX: 0.05 }, { opacity: 1, scaleX: 1, duration: 1.1, ease: 'power2.out' }, 0.5)
      .fromTo(q('.zh-g-room img'), { scale: 1.3 }, { scale: 1.02, duration: 2.2, ease: 'power3.out' }, 0.45)
      .to(q('.zh-g-room'), { opacity: 1, duration: 1.0 }, 0.5)
      .call(() => setOpen(true), null, 1.75)
      .to(el, { autoAlpha: 0, duration: 0.7, ease: 'power1.out', onComplete: () => setGateOn(false) }, 1.9)
  }

  /* ---------------- name fitting ---------------- */
  useIso(() => {
    const el = root.current
    if (!el) return
    fitNames(el)
    const on = () => fitNames(el)
    addEventListener('resize', on)
    document.fonts?.ready.then(on)
    return () => removeEventListener('resize', on)
  }, [namesKey])

  /* ---------------- hero intro ---------------- */
  useIso(() => {
    const el = root.current
    if (!open || !el || reduceMotion()) return
    const ctx = gsap.context(() => {
      const split = SplitText.create('.zh-name', { type: 'chars', charsClass: 'zh-ch' })
      const tl = gsap.timeline({ delay: preview ? 0.15 : 0.05 })
      tl.from('.zh-hero .zh-ray', { scale: 0, svgOrigin: '0 0', duration: 1.4, ease: 'expo.out', stagger: { each: 0.012, from: 'start' } }, 0)
        .from('.zh-hero .zh-sun-rays', { rotation: -40, svgOrigin: '0 0', duration: 2.4, ease: 'power3.out' }, 0)
        .from('.zh-frame-line', { scaleX: 0, duration: 1.2, ease: 'power3.inOut', stagger: 0.08 }, 0.2)
        .from('.zh-hero .zh-corner', { autoAlpha: 0, scale: 0.6, duration: 0.9, ease: 'power3.out', stagger: 0.06 }, 0.4)
        .from('.zh-hero .zh-fade', { y: 18, autoAlpha: 0, duration: 1, ease: 'power3.out', stagger: 0.08 }, 0.45)
        .from(split.chars, { yPercent: 110, autoAlpha: 0, duration: 1.1, ease: 'power4.out', stagger: 0.04 }, 0.55)
        .from('.zh-amp', { scale: 0.4, autoAlpha: 0, rotation: -20, duration: 1.1, ease: 'back.out(1.6)' }, 0.95)
      return () => split.revert()
    }, el)
    return () => ctx.revert()
  }, [open, namesKey])

  /* ---------------- scroll choreography ---------------- */
  useIso(() => {
    const el = root.current
    if (!el || reduceMotion()) return
    const ctx = gsap.context(() => {
      // hero recedes; sunburst keeps turning with scroll
      gsap.to('.zh-hero-in', { yPercent: -10, autoAlpha: 0.2, ease: 'none', scrollTrigger: { trigger: '.zh-hero', start: 'top top', end: 'bottom top', scrub: true } })
      gsap.to('.zh-hero-bg img', { scale: 1.12, ease: 'none', scrollTrigger: { trigger: '.zh-hero', start: 'top top', end: 'bottom top', scrub: true } })

      // letter — arch photo reveal + parallax
      gsap.fromTo('.zh-arch', { clipPath: 'inset(40% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: '.zh-arch', start: 'top 92%', end: 'top 40%', scrub: true } })
      gsap.fromTo('.zh-arch img', { yPercent: -8, scale: 1.18 }, { yPercent: 8, scale: 1.05, ease: 'none', scrollTrigger: { trigger: '.zh-arch', start: 'top bottom', end: 'bottom top', scrub: true } })

      // triptych — arches rise one after another
      gsap.utils.toArray('.zh-trip-item').forEach((it, i) => {
        gsap.fromTo(it.querySelector('.zh-trip-ph'), { clipPath: 'inset(100% 0% 0% 0%)' }, {
          clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'power3.inOut', delay: i * 0.15,
          scrollTrigger: { trigger: '.zh-trip-row', start: 'top 80%', once: true },
        })
        gsap.fromTo(it.querySelector('img'), { scale: 1.3 }, { scale: 1, duration: 2, ease: 'power3.out', delay: i * 0.15, scrollTrigger: { trigger: '.zh-trip-row', start: 'top 80%', once: true } })
        gsap.from(it.querySelector('figcaption'), { y: 20, autoAlpha: 0, duration: 1, ease: 'power3.out', delay: 0.6 + i * 0.15, scrollTrigger: { trigger: '.zh-trip-row', start: 'top 80%', once: true } })
      })

      // champagne — liquid gold rises, photo drifts
      gsap.fromTo('.zh-champ-pour', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.zh-champ', start: 'top 70%', end: 'bottom 60%', scrub: true } })
      gsap.fromTo('.zh-champ-bg img', { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.02, ease: 'none', scrollTrigger: { trigger: '.zh-champ', start: 'top bottom', end: 'bottom top', scrub: true } })

      // date card flips in 3D with scroll
      gsap.fromTo('.zh-card-in', { rotationY: 0 }, {
        rotationY: 180, ease: 'power2.inOut',
        scrollTrigger: { trigger: '.zh-card', start: 'top 78%', end: 'center 48%', scrub: 0.6 },
      })
      gsap.fromTo('.zh-card', { y: 40 }, { y: -20, ease: 'none', scrollTrigger: { trigger: '.zh-card', start: 'top bottom', end: 'bottom top', scrub: true } })

      // ornaments draw in
      gsap.utils.toArray('.zh-sec .zh-fan, .zh-sec .zh-chev').forEach((o) => {
        gsap.from(o, { scaleX: 0.2, autoAlpha: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: o, start: 'top 90%', once: true } })
      })
      gsap.utils.toArray('.zh-rv').forEach((n) => {
        gsap.from(n, { y: 40, autoAlpha: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: n, start: 'top 88%', once: true } })
      })

      // ending
      gsap.fromTo('.zh-end-bg img', { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.zh-end', start: 'top bottom', end: 'bottom bottom', scrub: true } })
      gsap.from('.zh-end .zh-ray', { scale: 0, svgOrigin: '0 0', duration: 1.6, ease: 'expo.out', stagger: 0.01, scrollTrigger: { trigger: '.zh-end', start: 'top 55%', once: true } })
      gsap.from('.zh-end-in > *', { y: 40, autoAlpha: 0, stagger: 0.12, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.zh-end', start: 'top 50%', once: true } })
    }, el)
    return () => ctx.revert()
  }, [])

  useEffect(() => { if (open) requestAnimationFrame(() => ScrollTrigger.refresh()) }, [open])

  return (
    <div ref={root} className={`invite t-zarhal ${open ? 'is-open' : ''}`} style={vars}>
      {/* ============ GATE — the palace doors ============ */}
      {gateOn && (
        <div ref={gate} className="zh-g" onClick={openGate} role="dialog" aria-label="Taklifnoma eshigi">
          <div className="zh-g-room" aria-hidden="true"><Photo src={P.chandeliers} w={1600} eager /></div>
          <div className="zh-g-light" aria-hidden="true" />
          <div className="zh-g-doors" aria-hidden="true">
            <div className="zh-door l">
              <DoorInlay />
              <span className="zh-door-handle" />
            </div>
            <div className="zh-door r">
              <DoorInlay />
              <span className="zh-door-handle" />
            </div>
          </div>
          <header className="zh-g-top">
            <span>Taklifnoma</span>
            <b>{dateLine}</b>
          </header>
          <button type="button" className="zh-g-medal" data-open onClick={(e) => { e.stopPropagation(); openGate() }} aria-label="Taklifnomani ochish">
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <defs>
                <path id="zhMedalRing" d="M60 60 m-47 0 a47 47 0 1 1 94 0 a47 47 0 1 1 -94 0" />
              </defs>
              <circle cx="60" cy="60" r="58" className="m-o" />
              <circle cx="60" cy="60" r="38" className="m-i" />
              <text className="m-ring"><textPath href="#zhMedalRing">ZARHAL · TAKLIFNOMA · ZARHAL · TAKLIFNOMA · </textPath></text>
            </svg>
            <span className="zh-g-ini">{initials[0]}<i>&amp;</i>{initials[1] || ''}</span>
          </button>
          <p className="zh-g-hint">Eshikni oching</p>
          <p className="zh-g-for">{inv.greeting || 'Muhtaram mehmonimiz'}</p>
        </div>
      )}

      <MusicMedal music={music} show={open} />

      {/* ============ HERO ============ */}
      <section className="zh-hero" aria-label="Taklifnoma">
        <div className="zh-hero-bg" aria-hidden="true"><Photo src={P.ballroom} w={1800} eager /></div>
        <div className="zh-hero-shade" aria-hidden="true" />
        <div className="zh-hero-in">
          <Sunburst />
          <div className="zh-frame">
            <span className="zh-frame-line t" aria-hidden="true" /><span className="zh-frame-line b" aria-hidden="true" />
            <Corner className="tl" /><Corner className="tr" /><Corner className="bl" /><Corner className="br" />
            <p className="zh-kick zh-fade">{inv.hosts}</p>
            <p className="zh-sub zh-fade">{b ? 'farzandlari' : 'aziz farzandi'}</p>
            <h1 className="zh-names" key={namesKey}>
              <span className="zh-name-row"><span className="zh-name">{a}</span></span>
              {b && <span className="zh-amp" aria-hidden="true">&amp;</span>}
              {b && <span className="zh-name-row"><span className="zh-name">{b}</span></span>}
            </h1>
            <p className="zh-ev zh-fade">{(inv.eventLabel || "Nikoh to'yi").toLowerCase()} munosabati bilan<br />sizni tantanaga taklif qiladi</p>
            <div className="zh-hero-date zh-fade">
              <span>{f.weekday}</span>
              <b>{dateLine}</b>
              <span>soat {f.time}</span>
            </div>
          </div>
        </div>
        <span className="zh-scroll" aria-hidden="true"><i /></span>
      </section>

      {/* ============ LETTER ============ */}
      <section className="zh-sec zh-letter">
        <div className="zh-letter-grid">
          <div className="zh-letter-tx">
            <Fan />
            <p className="zh-greet zh-rv">{inv.greeting || 'Muhtaram mehmonimiz'},</p>
            <ScrubText text={inv.message} className="zh-msg" />
            <div className="zh-sign zh-rv">
              <span>Hurmat bilan,</span>
              <b>{inv.hosts}</b>
            </div>
          </div>
          <figure className="zh-arch"><Photo src={P.chandelier} w={1200} alt="Oltin billur qandil" /></figure>
        </div>
      </section>

      {/* ============ TRIPTYCH — palace night ============ */}
      <section className="zh-sec zh-trip">
        <Chevrons />
        <p className="zh-label zh-rv">Saroy kechasi</p>
        <h2 className="zh-h2 zh-rv">Oltin <em>oqshom</em></h2>
        <div className="zh-trip-row">
          <figure className="zh-trip-item">
            <div className="zh-trip-ph"><Photo src={P.hall} w={900} alt="Billur qandilli zal" /></div>
            <figcaption><b>I</b>Billur qandillar ostida</figcaption>
          </figure>
          <figure className="zh-trip-item mid">
            <div className="zh-trip-ph"><Photo src={P.couple} w={900} alt="Kelin va kuyov" /></div>
            <figcaption><b>II</b>Ikki qalb — bir yo'l</figcaption>
          </figure>
          <figure className="zh-trip-item">
            <div className="zh-trip-ph"><Photo src={P.candles} w={900} alt="Shamlar bilan bezatilgan dasturxon" /></div>
            <figcaption><b>III</b>Oltin dasturxon</figcaption>
          </figure>
        </div>
      </section>

      {/* ============ CHAMPAGNE TOWER ============ */}
      <section className="zh-champ" aria-label="Shampan minorasi">
        <div className="zh-champ-bg" aria-hidden="true"><Photo src={P.coupes} w={1800} alt="" /></div>
        <div className="zh-champ-shade" aria-hidden="true" />
        <div className="zh-champ-pour" aria-hidden="true" />
        <Bubbles />
        <div className="zh-champ-in">
          <p className="zh-label zh-rv">Shampan minorasi</p>
          <h2 className="zh-champ-h zh-rv">Baxt qadahi<br /><em>to'lib-toshsin</em></h2>
          <p className="zh-champ-p zh-rv">Har bir qadah — bir tilak. O'sha oqshom ularning eng yorqini sizdan bo'ladi.</p>
        </div>
      </section>

      {/* ============ DATE — the gold card ============ */}
      <section className="zh-sec zh-date">
        <Fan />
        <p className="zh-label zh-rv">Sana</p>
        <div className="zh-card" aria-label={`${f.weekday}, ${f.day}-${f.month} ${f.year}, soat ${f.time}`}>
          <div className="zh-card-in">
            <div className="zh-card-face front" aria-hidden="true">
              <Corner className="tl" /><Corner className="tr" /><Corner className="bl" /><Corner className="br" />
              <Sunburst className="mini" rays={36} />
              <span className="zh-card-ini">{initials[0]}<i>&amp;</i>{initials[1] || ''}</span>
              <span className="zh-card-k">Kunni saqlab qo'ying</span>
            </div>
            <div className="zh-card-face back">
              <Corner className="tl" /><Corner className="tr" /><Corner className="bl" /><Corner className="br" />
              <span className="zh-card-wd">{f.weekday}</span>
              <b className="zh-card-day">{f.day}</b>
              <span className="zh-card-my">{f.month} · {f.year}</span>
              <span className="zh-card-rule" aria-hidden="true" />
              <span className="zh-card-time">soat {f.time}</span>
            </div>
          </div>
        </div>
        {features.countdown !== false && (
          <div className="zh-count zh-rv">
            <p className="zh-label">Tantanagacha</p>
            <DecoClock datetime={inv.datetime} />
          </div>
        )}
        <div className="zh-rv"><CalendarButton inv={inv} className="zh-cal" /></div>
      </section>

      {/* ============ VENUE ============ */}
      <section className="zh-sec zh-venue">
        <Chevrons />
        <p className="zh-label zh-rv">Manzil</p>
        <h2 className="zh-h2 zh-venue-name zh-rv">{inv.venue.name}</h2>
        <p className="zh-venue-addr zh-rv">{inv.venue.address}</p>
        <div className="zh-venue-map zh-rv">
          <Corner className="tl" /><Corner className="tr" /><Corner className="bl" /><Corner className="br" />
          <MapCard inv={inv} />
        </div>
      </section>

      {/* ============ RSVP ============ */}
      {showRsvp && (
        <section className="zh-sec zh-rsvp" id="zh-reply">
          <div className="zh-panel">
            <Corner className="tl" /><Corner className="tr" /><Corner className="bl" /><Corner className="br" />
            <Fan />
            <p className="zh-label">Javob</p>
            <h2 className="zh-h2">Tashrifingizni <em>tasdiqlang</em></h2>
            <p className="zh-lead">Sizga munosib joy hozirlashimiz uchun javobingizni oldindan bildiring.</p>
            <Rsvp inv={inv} confettiColors={['#d4af37', '#f6e27a', '#fff3c4', '#8a6a1f']} />
          </div>
        </section>
      )}

      {/* ============ WISHES ============ */}
      {showWishes && (
        <section className="zh-sec zh-wish">
          <Chevrons />
          <p className="zh-label zh-rv">Tilaklar kitobi</p>
          <h2 className="zh-h2 zh-rv">Yosh oilaga <em>ezgu so'z</em></h2>
          <div className="zh-rv"><WishStack inv={inv} initial={inv.demo ? SAMPLE_WISHES : []} /></div>
        </section>
      )}

      {/* ============ ENDING ============ */}
      <section className="zh-end">
        <div className="zh-end-bg" aria-hidden="true"><Photo src={P.tower} w={1800} /></div>
        <div className="zh-end-shade" aria-hidden="true" />
        <Sunburst className="end" rays={40} />
        <div className="zh-end-in">
          <p className="zh-label">{dateLine} · soat {f.time}</p>
          <h2 className="zh-end-h">Sizni kutamiz</h2>
          <p className="zh-end-names">{inv.names.join(' & ')}</p>
          <span className="zh-end-rule" aria-hidden="true" />
          <p className="zh-end-hosts">{inv.hosts}</p>
        </div>
      </section>

      <InviteCredit inv={inv} className="zh-credit" />
      <Grain opacity={0.06} />
    </div>
  )
}
