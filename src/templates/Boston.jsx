import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import './boston.css'
import { formatDate } from '../lib/date.js'
import { SAMPLE_WISHES } from '../data/invitations.js'
import {
  CalendarButton, Grain, InviteCredit, MapCard, Photo, Rsvp, ScrubText, WishStack,
  gfonts, gsap, img, isLite, reduceMotion, ScrollTrigger, useFonts, useGateState, useIso, useMusic, useSmoothScroll,
} from '../components/fx.jsx'

/*
 * Bo'ston — gullagan bog' va oltin soat.
 * Gate: temir bog' darvozasi (orasidan bog' ko'rinadi) — medalyonni bosganda eshiklar 3D ochiladi.
 * Signature: skroll bilan o'sadigan novdalar (DrawSVG), gerbariy kartochkalari ag'darilib sana chiqadi,
 * bog' yo'lagi bo'ylab gorizontal sayr, sekin to'kiladigan gulbarglar.
 */

const FONTS = gfonts(
  'Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400;1,500',
  'Great+Vibes',
  'Jost:wght@300;400;500',
)

const U = id => `https://images.unsplash.com/photo-${id}`
const P = {
  gateGarden: U('1572085313466-6710de8d7ba3'), // atirgulli ravoq ostidagi yo'lak
  heroArch: U('1670529776180-60e4132ab90c'), // oq gulli ravoq
  bouquet: U('1737236118705-b8cea5821ce7'),
  peony: U('1579664872746-55e2a805d705'),
  pressed: U('1547319783-a93eee4a9bf6'),
  fern: U('1528553688096-8e0735356dae'),
  bluebell: U('1516705564083-34e4e9e704e9'),
  leaves: U('1638294621924-be97f5f92413'),
  arch2: U('1641834919507-b0271fe5186b'),
  walkCouple: U('1775126964899-ae7b573d77e9'),
  whiteRoses: U('1768102435374-fe84095302df'),
  table: U('1533120921505-7f40f5237ee1'),
  lavender: U('1750917510161-b512bd6e06ab'),
  pinkRose: U('1624707787335-15dad2e34a8f'),
  ceremony: U('1727081203667-4792c134061a'),
  kiss: U('1611272945544-04b05325f616'),
  couple: U('1722805740177-04256b6517f2'),
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']

/* ------------------------------------------------------------------ */
/* Botanika: kubik egri chiziq bo'ylab barg va gullar                   */
/* ------------------------------------------------------------------ */
function bez(p0, p1, p2, p3, t) {
  const u = 1 - t
  const x = u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0]
  const y = u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]
  const dx = 3 * u * u * (p1[0] - p0[0]) + 6 * u * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0])
  const dy = 3 * u * u * (p1[1] - p0[1]) + 6 * u * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1])
  return { x, y, a: (Math.atan2(dy, dx) * 180) / Math.PI }
}

/** segs: [[p0,p1,p2,p3], ...]  → { d, leaves: [{x,y,a,side,s}], blooms: [{x,y,s}] } */
function sprig(segs, { every = 0.2, size = 1, seed = 3, bloomAt = [] } = {}) {
  let a = seed
  const r = () => { a = (a * 16807) % 2147483647; return a / 2147483647 }
  const d = segs.map((s, i) => `${i ? '' : `M${s[0][0]} ${s[0][1]} `}C${s[1][0]} ${s[1][1]} ${s[2][0]} ${s[2][1]} ${s[3][0]} ${s[3][1]}`).join(' ')
  const leaves = []
  let side = 1
  segs.forEach((s, si) => {
    for (let t = every * 0.6; t < 1; t += every) {
      const p = bez(...s, t)
      side *= -1
      leaves.push({ x: p.x, y: p.y, a: p.a + side * (38 + r() * 22), s: size * (0.75 + r() * 0.5) * (1 - (si / segs.length) * 0.25), side })
    }
  })
  const blooms = bloomAt.map(([si, t, sc]) => { const p = bez(...segs[si], t); return { x: p.x, y: p.y, s: sc } })
  return { d, leaves, blooms }
}

const LEAF = 'M0 0 C 7 -9 20 -11 30 0 C 20 7 7 7 0 0 Z'
const VEIN = 'M1 0 L 27 0'

function Bloom({ x, y, s = 1, tone = 'blush' }) {
  return (
    <g className={`bs-bloom ${tone}`} transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 72, 144, 216, 288].map(r => <ellipse key={r} cx="0" cy="-6.5" rx="5.2" ry="7.4" transform={`rotate(${r})`} />)}
      <circle r="3.4" className="bs-bloom-c" />
    </g>
  )
}

function Branch({ data, className = '', tone, viewBox, flip = false }) {
  return (
    <svg className={`bs-branch ${className}`} viewBox={viewBox} aria-hidden="true" style={flip ? { transform: 'scaleX(-1)' } : undefined}>
      <path d={data.d} className="bs-stem" />
      {data.leaves.map((l, i) => (
        <g key={i} transform={`translate(${l.x.toFixed(1)} ${l.y.toFixed(1)}) rotate(${l.a.toFixed(1)}) scale(${l.s.toFixed(2)})`}>
          <g className="bs-leaf"><path d={LEAF} /><path d={VEIN} className="bs-vein" /></g>
        </g>
      ))}
      {data.blooms.map((b, i) => <Bloom key={i} {...b} tone={tone} />)}
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* Ismni sig'dirish (uzun ismlar)                                      */
/* ------------------------------------------------------------------ */
function useFit(ref, deps) {
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => {
      el.querySelectorAll('[data-fit]').forEach(n => {
        n.style.fontSize = ''
        const max = parseFloat(getComputedStyle(n).fontSize)
        const box = n.parentElement.clientWidth
        let size = max
        n.style.whiteSpace = 'nowrap'
        while (n.scrollWidth > box && size > 18) { size -= 2; n.style.fontSize = `${size}px` }
      })
    }
    fit()
    document.fonts?.ready.then(fit)
    addEventListener('resize', fit)
    return () => removeEventListener('resize', fit)
  }, deps) // eslint-disable-line react-hooks/exhaustive-deps
}

/* ------------------------------------------------------------------ */
/* Gulbarglar — arzon CSS animatsiya, yengil rejimda yo'q               */
/* ------------------------------------------------------------------ */
function Petals({ count = 14 }) {
  const items = useMemo(() => {
    let a = 41
    const r = () => { a = (a * 16807) % 2147483647; return a / 2147483647 }
    return Array.from({ length: count }, (_, i) => ({
      left: `${(r() * 100).toFixed(1)}%`, dur: `${(13 + r() * 12).toFixed(1)}s`, delay: `${(-r() * 20).toFixed(1)}s`,
      size: `${(9 + r() * 10).toFixed(0)}px`, drift: `${(r() * 120 - 60).toFixed(0)}px`, tone: i % 3,
    }))
  }, [count])
  const [on, setOn] = useState(false)
  useEffect(() => { setOn(!isLite() && !reduceMotion()) }, [])
  if (!on) return null
  return (
    <div className="bs-petals" aria-hidden="true">
      {items.map((p, i) => (
        <span key={i} className={`bs-petal t${p.tone}`} style={{ left: p.left, '--dur': p.dur, '--delay': p.delay, '--sz': p.size, '--dx': p.drift }} />
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Sanoq — barg halqali medalyonlar                                    */
/* ------------------------------------------------------------------ */
function left(target) {
  const ms = Math.max(0, target - Date.now())
  return { done: ms === 0, d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60 }
}

const RING = (() => {
  const out = []
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2
    out.push({ x: 50 + Math.cos(a) * 44, y: 50 + Math.sin(a) * 44, r: (a * 180) / Math.PI + 90 + (i % 2 ? 24 : -24) })
  }
  return out
})()

function Countdown({ datetime }) {
  const [y, mo, d] = datetime.split('T')[0].split('-').map(Number)
  const [hh, mm] = (datetime.split('T')[1] || '00:00').split(':').map(Number)
  const target = Date.UTC(y, mo - 1, d, hh - 5, mm)
  const [t, setT] = useState(() => left(target))
  useEffect(() => { const id = setInterval(() => setT(left(target)), 1000); return () => clearInterval(id) }, [target])
  if (t.done) return <p className="bs-clock-done">To'y bo'lib o'tdi. Tashrifingiz uchun rahmat!</p>
  const units = [[t.d, 'kun'], [t.h, 'soat'], [t.m, 'daqiqa'], [t.s, 'soniya']]
  return (
    <div className="bs-clock" role="timer" aria-label={`${t.d} kun ${t.h} soat ${t.m} daqiqa qoldi`}>
      {units.map(([v, l]) => (
        <div className="bs-clock-u" key={l}>
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="44" className="bs-clock-ring" />
            {RING.map((p, i) => (
              <path key={i} d="M0 0 C 2.5 -3.2 7 -3.8 10.5 0 C 7 2.4 2.5 2.4 0 0 Z" className="bs-clock-leaf"
                transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.r.toFixed(0)})`} />
            ))}
          </svg>
          <b>{String(v).padStart(2, '0')}</b>
          <span>{l}</span>
        </div>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Musiqa — gul g'unchasi                                              */
/* ------------------------------------------------------------------ */
function BudToggle({ music }) {
  if (!music.has) return null
  return (
    <button type="button" className={`bs-music ${music.playing ? 'on' : ''}`} onClick={music.toggle}
      aria-label={music.playing ? "Musiqani to'xtatish" : 'Musiqani yoqish'}>
      <svg viewBox="0 0 60 60" aria-hidden="true">
        <g className="bs-music-rose">
          {[0, 45, 90, 135, 180, 225, 270, 315].map(r => <ellipse key={r} cx="30" cy="18" rx="7" ry="11" transform={`rotate(${r} 30 30)`} />)}
          <circle cx="30" cy="30" r="7" className="bs-music-core" />
        </g>
      </svg>
      <span className="bs-music-eq" aria-hidden="true"><i /><i /><i /></span>
    </button>
  )
}

/* ================================================================== */
export default function Boston({ inv, preview = false, embed = false }) {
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
  const namesKey = inv.names.join('|')
  const initials = inv.names.map(n => (n || '').trim()[0] || '').join(' & ')
  const features = inv.features || {}
  const dotDate = `${f.dd} · ${ROMAN[Number(f.mm) - 1]} · ${f.year}`
  useFit(root, [namesKey])

  /* botanika (bir marta hisoblanadi) */
  const bot = useMemo(() => ({
    // bosh sahifa: ismlar ostidagi ochiq gulchambar (chap tarmoq; o'ngi — ko'zgu)
    wreath: sprig([[[200, 10], [120, 20], [40, 70], [20, 150]], [[20, 150], [5, 200], [40, 250], [110, 262]]], { every: 0.16, size: 0.95, seed: 7, bloomAt: [[0, 0.45, 0.9], [1, 0.55, 1.05], [1, 0.95, 0.7]] }),
    // sahifa yonidan o'sadigan uzun novda
    vine: sprig([[[30, 0], [90, 120], [-10, 220], [40, 340]], [[40, 340], [90, 460], [0, 560], [50, 700]]], { every: 0.12, size: 0.9, seed: 11, bloomAt: [[0, 0.7, 0.8], [1, 0.35, 0.9], [1, 0.9, 0.75]] }),
    // bo'lim ajratgichi
    divider: sprig([[[0, 30], [80, 0], [160, 60], [240, 30]], [[240, 30], [320, 0], [400, 60], [480, 30]]], { every: 0.18, size: 0.7, seed: 5, bloomAt: [[0, 0.98, 0.75]] }),
    // gate tepasidagi pechak
    ivy: sprig([[[0, 20], [120, 70], [260, -10], [400, 40]], [[400, 40], [540, 90], [680, 0], [800, 30]]], { every: 0.07, size: 1.1, seed: 19, bloomAt: [[0, 0.3, 0.9], [1, 0.62, 1]] }),
  }), [])

  /* ---------------- gate: darvoza ochiladi ---------------- */
  const openGate = () => {
    if (busy.current) return
    busy.current = true
    music.play()
    const el = gate.current
    if (!el || reduceMotion()) { setOpen(true); setGateOn(false); return }
    const q = gsap.utils.selector(el)
    const tl = gsap.timeline({ defaults: { ease: 'power3.inOut' } })
    tl.to(q('.bs-g-medal'), { scale: 1.12, duration: 0.25, ease: 'power2.out' }, 0)
      .to(q('.bs-g-medal'), { scale: 0.4, autoAlpha: 0, duration: 0.5, ease: 'power2.in' }, 0.25)
      .to(q('.bs-g-hint, .bs-g-top, .bs-g-foot'), { autoAlpha: 0, y: 12, duration: 0.5, stagger: 0.05 }, 0)
      .to(q('.bs-g-door.l'), { rotationY: -108, duration: 1.7 }, 0.45)
      .to(q('.bs-g-door.r'), { rotationY: 108, duration: 1.7 }, 0.45)
      .to(q('.bs-g-ivy'), { y: -80, autoAlpha: 0, duration: 1.1 }, 0.5)
      .to(q('.bs-g-bg'), { scale: 1, filter: 'blur(0px) brightness(1)', duration: 2.2, ease: 'power2.out' }, 0.45)
      .to(q('.bs-g-light'), { opacity: 1, duration: 1.2, ease: 'power1.in' }, 1.1)
      .call(() => setOpen(true), null, 1.9)
      .to(el, { autoAlpha: 0, duration: 0.8, ease: 'power1.out', onComplete: () => setGateOn(false) }, 2.0)
  }

  /* ---------------- hero intro ---------------- */
  useIso(() => {
    const el = root.current
    if (!open || !el || reduceMotion()) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: preview ? 0.15 : 0.05 })
      tl.from('.bs-hero-arch', { clipPath: 'inset(100% 0% 0% 0% round 999px 999px 0 0)', duration: 1.6, ease: 'power3.inOut' }, 0)
        .from('.bs-hero-arch img', { scale: 1.25, duration: 2.2, ease: 'power3.out' }, 0)
        .from('.bs-hero .bs-stem', { drawSVG: 0, duration: 2, ease: 'power2.inOut' }, 0.4)
        .from('.bs-hero .bs-leaf', { scale: 0, transformOrigin: '0% 50%', duration: 0.6, stagger: 0.03, ease: 'back.out(2)' }, 0.8)
        .from('.bs-hero .bs-bloom', { scale: 0, rotation: -60, transformOrigin: '50% 50%', duration: 0.9, stagger: 0.12, ease: 'back.out(2.2)' }, 1.4)
        .from('.bs-hero-t > *', { y: 22, autoAlpha: 0, duration: 1.1, stagger: 0.09, ease: 'power3.out' }, 0.6)
    }, el)
    return () => ctx.revert()
  }, [open, namesKey])

  /* ---------------- scroll choreography ---------------- */
  useIso(() => {
    const el = root.current
    if (!el || reduceMotion()) return
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()

      // hero: arch parallax
      gsap.to('.bs-hero-arch img', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.bs-hero', start: 'top top', end: 'bottom top', scrub: true } })

      // novdalar skroll bilan o'sadi
      gsap.utils.toArray('.bs-grow').forEach(svg => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: svg, start: 'top 85%', end: 'bottom 55%', scrub: 0.8 } })
        tl.from(svg.querySelectorAll('.bs-stem'), { drawSVG: 0, ease: 'none', duration: 1 }, 0)
          .from(svg.querySelectorAll('.bs-leaf'), { scale: 0, transformOrigin: '0% 50%', stagger: 0.04, duration: 0.3, ease: 'none' }, 0.05)
          .from(svg.querySelectorAll('.bs-bloom'), { scale: 0, rotation: -45, transformOrigin: '50% 50%', stagger: 0.1, duration: 0.3, ease: 'none' }, 0.5)
      })

      // xat surati — lenta bilan yopishtirilgan polaroid
      gsap.from('.bs-polaroid', { y: 80, rotation: 9, autoAlpha: 0, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: '.bs-letter', start: 'top 70%', once: true } })

      // gerbariy: kartochkalar navbat bilan ag'dariladi
      const cards = gsap.utils.toArray('.bs-herb-card')
      gsap.from(cards, { y: 60, autoAlpha: 0, rotation: (i) => (i % 2 ? 6 : -6), duration: 1.1, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: '.bs-herb-grid', start: 'top 85%', once: true } })
      ScrollTrigger.create({
        trigger: '.bs-herb-grid', start: 'top 45%', once: true,
        onEnter: () => cards.forEach((c, i) => { if (!c.classList.contains('turned')) gsap.delayedCall(0.25 + i * 0.32, () => c.classList.add('turned')) }),
      })

      // bog' yo'lagi — gorizontal sayr
      const track = el.querySelector('.bs-walk-track')
      if (track) {
        const dist = () => Math.max(0, track.scrollWidth - innerWidth)
        gsap.to(track, {
          x: () => -dist(), ease: 'none',
          scrollTrigger: { trigger: '.bs-walk', start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true },
        })
        gsap.utils.toArray('.bs-walk-item img').forEach(im => {
          gsap.fromTo(im, { xPercent: -8 }, { xPercent: 8, ease: 'none', scrollTrigger: { trigger: '.bs-walk', start: 'top top', end: () => `+=${dist()}`, scrub: true } })
        })
      }

      mm.add('(min-width: 900px)', () => {
        gsap.to('.bs-side-vine.l', { y: -120, ease: 'none', scrollTrigger: { trigger: '.bs-letter', start: 'top bottom', end: 'bottom top', scrub: true } })
      })

      // umumiy chiqishlar
      gsap.utils.toArray('.bs-rv').forEach(n => {
        gsap.from(n, { y: 44, autoAlpha: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: n, start: 'top 88%', once: true } })
      })
      gsap.fromTo('.bs-arch-frame', { clipPath: 'inset(30% 12% 0% 12% round 999px 999px 0 0)' }, {
        clipPath: 'inset(0% 0% 0% 0% round 999px 999px 0 0)', ease: 'none',
        scrollTrigger: { trigger: '.bs-arch-frame', start: 'top 92%', end: 'center 55%', scrub: true },
      })

      // yakun — oltin nur
      gsap.fromTo('.bs-end-bg img', { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.bs-end', start: 'top bottom', end: 'bottom bottom', scrub: true } })
      gsap.from('.bs-end-in > *', { y: 46, autoAlpha: 0, stagger: 0.14, duration: 1.3, ease: 'power3.out', scrollTrigger: { trigger: '.bs-end', start: 'top 45%', once: true } })
    }, el)
    return () => ctx.revert()
  }, [])

  useEffect(() => { if (open) requestAnimationFrame(() => ScrollTrigger.refresh()) }, [open])

  const turn = (e) => e.currentTarget.classList.toggle('turned')

  const herb = [
    { photo: P.peony, no: '01', latin: 'Paeonia', name: 'Pion', mean: 'baxt', k: 'Kun', v: f.weekday, small: true },
    { photo: P.pressed, no: '02', latin: 'Rosa', name: 'Atirgul', mean: 'muhabbat', k: 'Sana', v: f.day },
    { photo: P.bluebell, no: '03', latin: 'Nigella', name: 'Sedana', mean: 'vafo', k: `Oy · ${f.year}`, v: f.month, small: true },
    { photo: P.fern, no: '04', latin: 'Filix', name: 'Qirqquloq', mean: 'sadoqat', k: 'Soat', v: f.time },
  ]

  const walk = [
    { photo: P.arch2, t: "Har bir bog' bitta urug'dan boshlanadi" },
    { photo: P.walkCouple, t: "Ikki so'qmoq — bitta yo'l" },
    { photo: P.pinkRose, t: 'Atirgullar guvoh bo‘ladi' },
    { photo: P.lavender, t: 'Oqshom — oltin nurda' },
    { photo: P.table, t: "Dasturxon — bog' o'rtasida" },
    { photo: P.whiteRoses, t: 'Muhabbat — eng nafis gul' },
  ]

  const vars = { '--bs-gate': `url(${img(P.gateGarden, 1600)})` }

  return (
    <div ref={root} className={`invite t-boston ${open ? 'is-open' : ''}`} style={vars}>
      {/* ============ GATE — bog' darvozasi ============ */}
      {gateOn && (
        <div ref={gate} className="bs-g" onClick={openGate} role="dialog" aria-label="Taklifnoma darvozasi">
          <div className="bs-g-bg" aria-hidden="true"><Photo src={P.gateGarden} w={1600} eager /></div>
          <span className="bs-g-light" aria-hidden="true" />
          <div className="bs-g-doors" aria-hidden="true">
            {['l', 'r'].map(s => (
              <div key={s} className={`bs-g-door ${s}`}>
                <span className="bs-g-bars" />
                <span className="bs-g-rail top" /><span className="bs-g-rail mid" /><span className="bs-g-rail bot" />
                <svg className="bs-g-orn" viewBox="0 0 120 120" aria-hidden="true">
                  <path d="M60 60 C 60 40 80 34 88 46 C 96 58 84 70 74 64 C 66 59 70 50 77 53" />
                  <path d="M60 60 C 60 80 40 86 32 74 C 24 62 36 50 46 56 C 54 61 50 70 43 67" />
                  <path d="M60 18 C 50 30 50 44 60 60 C 70 44 70 30 60 18 Z" />
                  <path d="M60 102 C 50 90 50 76 60 60 C 70 76 70 90 60 102 Z" />
                  <circle cx="60" cy="60" r="6" />
                </svg>
                <svg className="bs-g-arch" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true">
                  <path d={s === 'l' ? 'M0 60 C 70 58 150 30 200 6' : 'M200 60 C 130 58 50 30 0 6'} />
                  <path d={s === 'l' ? 'M0 60 C 70 58 150 30 200 6' : 'M200 60 C 130 58 50 30 0 6'} />
                </svg>
              </div>
            ))}
          </div>
          <Branch data={bot.ivy} className="bs-g-ivy" viewBox="-10 -40 820 160" tone="blush" />
          <p className="bs-g-top">{inv.eventLabel}</p>
          <button type="button" className="bs-g-medal" data-open onClick={(e) => { e.stopPropagation(); openGate() }} aria-label="Taklifnomani ochish">
            <svg viewBox="0 0 160 160" aria-hidden="true" className="bs-g-medal-ring">
              {Array.from({ length: 22 }, (_, i) => {
                const ang = (i / 22) * Math.PI * 2
                return <path key={i} d={LEAF} className="bs-g-medal-leaf" transform={`translate(${80 + Math.cos(ang) * 64} ${80 + Math.sin(ang) * 64}) rotate(${(ang * 180) / Math.PI + 90 + (i % 2 ? 30 : -30)}) scale(.62)`} />
              })}
            </svg>
            <span className="bs-g-medal-in"><em>{initials}</em><small>{f.dd}.{f.mm}.{f.year}</small></span>
          </button>
          <p className="bs-g-hint">Darvozani oching</p>
          <p className="bs-g-foot">{inv.greeting || 'Aziz mehmonimiz'} — sizni bog'imizga taklif qilamiz</p>
        </div>
      )}

      <Petals count={14} />

      {/* ============ HERO ============ */}
      <section className="bs-hero" aria-label="Taklifnoma">
        <div className="bs-wash w1" aria-hidden="true" /><div className="bs-wash w2" aria-hidden="true" />
        <div className="bs-hero-arch"><Photo src={P.heroArch} w={1400} eager alt="Oq gullar bilan bezatilgan ravoq" /></div>
        <div className="bs-hero-t">
          <p className="bs-kicker">Bo'stonda nikoh to'yi</p>
          <p className="bs-hosts">{inv.hosts}</p>
          <p className="bs-it">{b ? 'farzandlari' : 'aziz farzandi'}</p>
          <h1 className="bs-names" key={namesKey}>
            <span className="bs-name-line"><span className="bs-name" data-fit>{a}</span></span>
            {b && <span className="bs-amp" aria-hidden="true">&amp;</span>}
            {b && <span className="bs-name-line"><span className="bs-name" data-fit>{b}</span></span>}
          </h1>
          <div className="bs-wreath" aria-hidden="true">
            <Branch data={bot.wreath} viewBox="0 0 210 270" tone="blush" className="wl" />
            <Branch data={bot.wreath} viewBox="0 0 210 270" tone="cream" className="wr" flip />
          </div>
          <p className="bs-hero-date">{f.weekday}, {f.day}-{f.month} {f.year} · soat {f.time}</p>
          <p className="bs-hero-venue">{inv.venue.name}</p>
        </div>
        <span className="bs-scroll" aria-hidden="true"><i /></span>
      </section>

      {/* ============ LETTER ============ */}
      <section className="bs-sec bs-letter">
        <Branch data={bot.vine} viewBox="-30 -10 160 720" className="bs-side-vine l bs-grow" tone="blush" />
        <div className="bs-letter-in">
          <div className="bs-letter-t">
            <p className="bs-script bs-greet bs-rv">{inv.greeting || 'Aziz mehmonimiz'},</p>
            <ScrubText text={inv.message} className="bs-msg" />
            <div className="bs-sign bs-rv">
              <span className="bs-sign-k">Hurmat bilan,</span>
              <b>{inv.hosts}</b>
            </div>
          </div>
          <figure className="bs-polaroid">
            <span className="bs-tape t1" aria-hidden="true" /><span className="bs-tape t2" aria-hidden="true" />
            <div className="bs-polaroid-ph"><Photo src={P.bouquet} w={900} alt="Kelin guldastasi" /></div>
            <figcaption>bahor guldastasi · {f.year}</figcaption>
          </figure>
        </div>
      </section>

      <Branch data={bot.divider} viewBox="-10 -20 500 110" className="bs-divider bs-grow" tone="blush" />

      {/* ============ HERBARIUM — sana kartochkalari ============ */}
      <section className="bs-sec bs-herb">
        <div className="bs-herb-head bs-rv">
          <span className="bs-kicker">Gerbariy · {f.year}</span>
          <h2 className="bs-h2">Sanamizni <em>gullar</em> saqlaydi</h2>
          <p>Har bir quritilgan gul ortida to'yimizning bir bo'lagi yashirin. Kartochkani bosib aylantiring.</p>
        </div>
        <div className="bs-herb-grid">
          {herb.map((h, i) => (
            <button type="button" key={h.no} className="bs-herb-card" onClick={turn} aria-label={`${h.k}: ${h.v}`}>
              <span className="bs-herb-in">
                <span className="bs-herb-face front">
                  <span className="bs-tape t1" aria-hidden="true" />
                  <span className="bs-herb-ph"><Photo src={h.photo} w={600} alt={h.name} /></span>
                  <span className="bs-herb-lab"><b>№ {h.no}</b><i>{h.latin}</i><small>{h.name} — {h.mean}</small></span>
                </span>
                <span className={`bs-herb-face back ${i % 2 ? 'alt' : ''}`}>
                  <small>{h.k}</small>
                  <b className={h.small ? 'sm' : ''}>{h.v}</b>
                  <span className="bs-herb-mini" aria-hidden="true"><svg viewBox="0 0 60 30"><path d="M2 26 C 18 4 42 4 58 26" /><path d={LEAF} transform="translate(16 16) rotate(-40) scale(.5)" /><path d={LEAF} transform="translate(44 16) rotate(-140) scale(.5)" /></svg></span>
                </span>
              </span>
            </button>
          ))}
        </div>
        <p className="bs-herb-sum bs-rv">{dotDate}</p>
      </section>

      {/* ============ GARDEN WALK — gorizontal ============ */}
      <section className="bs-walk" aria-label="Bog' yo'lagi">
        <div className="bs-walk-track">
          <div className="bs-walk-intro">
            <span className="bs-kicker">Bog' yo'lagi</span>
            <h2 className="bs-h2">Biz bilan <em>sayr qiling</em></h2>
            <p>Gullar orasidagi so'qmoq to'g'ri bayramimizga olib boradi.</p>
            <span className="bs-walk-arrow" aria-hidden="true">→</span>
          </div>
          {walk.map((w, i) => (
            <figure key={i} className={`bs-walk-item h${i % 3}`}>
              <div className="bs-walk-ph"><Photo src={w.photo} w={900} alt="" /></div>
              <figcaption><b>{ROMAN[i]}</b>{w.t}</figcaption>
            </figure>
          ))}
          <div className="bs-walk-end" aria-hidden="true"><span className="bs-script">{a}{b ? ` & ${b}` : ''}</span></div>
        </div>
      </section>

      {/* ============ DATE / COUNTDOWN ============ */}
      {features.countdown !== false && (
        <section className="bs-sec bs-count">
          <span className="bs-kicker bs-rv">To'yimizgacha</span>
          <h2 className="bs-h2 bs-rv">Bog' <em>gullashiga</em> oz qoldi</h2>
          <div className="bs-rv"><Countdown datetime={inv.datetime} /></div>
          <p className="bs-count-d bs-rv">{f.weekday}, {f.day}-{f.month} {f.year} · soat {f.time}</p>
          <div className="bs-rv"><CalendarButton inv={inv} className="bs-cal" /></div>
        </section>
      )}

      {/* ============ VENUE ============ */}
      <section className="bs-sec bs-venue">
        <div className="bs-venue-head bs-rv">
          <span className="bs-kicker">Manzil</span>
          <h2 className="bs-h2">{inv.venue.name}</h2>
          {inv.venue.address && <p>{inv.venue.address}</p>}
        </div>
        <div className="bs-venue-grid">
          <div className="bs-arch-frame"><Photo src={P.ceremony} w={1200} alt="Bog'dagi marosim" /></div>
          <div className="bs-venue-map bs-rv"><MapCard inv={inv} className="bs-map" /></div>
        </div>
      </section>

      {/* ============ RSVP ============ */}
      {features.rsvp !== false && (
        <section className="bs-sec bs-rsvp" id="bs-reply">
          <div className="bs-rsvp-bg" aria-hidden="true"><Photo src={P.kiss} w={1600} /></div>
          <div className="bs-rsvp-card bs-rv">
            <span className="bs-tape t1" aria-hidden="true" />
            <span className="bs-kicker">Javobingiz</span>
            <h2 className="bs-h2">Bog'imizda <em>ko'rishamizmi?</em></h2>
            <p className="bs-rsvp-sub">Sizga joy hozirlashimiz uchun javobingizni bildiring</p>
            <Rsvp inv={inv} confettiColors={['#5f7a52', '#e8b9ad', '#c59b52', '#faf7ef']} className="bs-rsvp-form" />
          </div>
        </section>
      )}

      {/* ============ WISHES ============ */}
      {features.wishes !== false && (
        <section className="bs-sec bs-wish">
          <div className="bs-wish-head bs-rv">
            <span className="bs-script">tilaklar</span>
            <h2 className="bs-h2">Tilaklar <em>bog'i</em></h2>
            <p>Yosh oilaga bir og'iz ezgu so'z qoldiring — u shu bog'da gullaydi</p>
          </div>
          <div className="bs-wish-page bs-rv">
            <WishStack inv={inv} initial={inv.demo ? SAMPLE_WISHES : []} className="bs-wishes" />
          </div>
        </section>
      )}

      {/* ============ ENDING ============ */}
      <section className="bs-end">
        <div className="bs-end-bg" aria-hidden="true"><Photo src={P.couple} w={2000} /></div>
        <div className="bs-end-in">
          <p className="bs-kicker light">Bog'imiz siz bilan gullaydi</p>
          <p className="bs-end-names bs-script">{a}{b && <><span className="bs-end-amp"> &amp; </span>{b}</>}</p>
          <p className="bs-end-date">{dotDate}</p>
          <p className="bs-end-venue">{inv.venue.name}</p>
        </div>
      </section>

      <InviteCredit inv={inv} className="bs-credit" />
      <BudToggle music={music} />
      <Grain opacity={0.06} blend="multiply" />
    </div>
  )
}
