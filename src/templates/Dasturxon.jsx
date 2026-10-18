import { useEffect, useMemo, useRef, useState } from 'react'
import './dasturxon.css'
import { formatDate, toInstant } from '../lib/date.js'
import { PHOTOS, SAMPLE_WISHES } from '../data/invitations.js'
import {
  CalendarButton, InviteCredit, MapCard, Photo, Rsvp, ScrubText, WishStack,
  gfonts, gsap, SplitText, img, reduceMotion, useFonts, useGateState, useIso, useMusic, useSmoothScroll,
} from '../components/fx.jsx'

/*
  DASTURXON — Nahor oshi. "Registonda tong otishi".
  Darvoza: tong oldi Registon (sovuq ko'k, yulduzlar) → bosilganda quyosh chiqadi, oltin nur peshtoqni yalab o'tadi.
  Hero: tong skroll bilan davom etadi — surat peshtoq (ravoq) shakliga kiradi, 06:00 yoyi to'ladi.
*/

/* ---------- small deterministic helpers ---------- */
const rng = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }

/** Yirtilgan qog'oz qirrasi (yuqori va pastki) — CSS mask uchun SVG. */
function tornMask(seed, depth = 7) {
  const r = rng(seed)
  const j = () => (r() < .1 ? r() * depth * .9 : 0)
  let d = `M0 ${(r() * depth).toFixed(1)}`
  for (let x = 3; x < 1000; x += 3 + r() * 9) d += ` L${x.toFixed(1)} ${(r() * depth + j()).toFixed(1)}`
  d += ` L1000 ${(r() * depth).toFixed(1)} L1000 ${(100 - r() * depth).toFixed(1)}`
  for (let x = 997; x > 0; x -= 3 + r() * 9) d += ` L${x.toFixed(1)} ${(100 - r() * depth - j()).toFixed(1)}`
  d += ` L0 ${(100 - r() * depth).toFixed(1)}Z`
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1000 100' preserveAspectRatio='none'><path d='${d}'/></svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

/** Muhr (non) uchun to'lqinsimon qirrali doira. */
const SCALLOP = (() => {
  let d = ''
  for (let i = 0; i <= 360; i++) {
    const t = (i / 360) * Math.PI * 2, rr = 46.6 + 3.2 * Math.cos(30 * t)
    d += `${i ? 'L' : 'M'}${(50 + rr * Math.cos(t)).toFixed(2)} ${(50 + rr * Math.sin(t)).toFixed(2)}`
  }
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path d='${d}Z'/></svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
})()

/** Peshtoq (ravoq) shakli: to'rtburchak ↔ ravoq bir xil nuqtalar soni bilan (GSAP clip-path tweeni uchun). */
function archPts({ l, r, s, a, b = 100 }) {
  const pts = [], N = 14, k = .62
  const y = (t) => s - (s - a) * Math.sin(t * k * Math.PI / 2) / Math.sin(k * Math.PI / 2)
  for (let i = 0; i < 4; i++) pts.push([l, b + (s - b) * i / 3])
  for (let i = 1; i <= N; i++) { const t = i / N; pts.push([l + (50 - l) * (1 - Math.cos(t * Math.PI / 2)), y(t)]) }
  for (let i = N - 1; i >= 0; i--) { const t = i / N; pts.push([r - (r - 50) * (1 - Math.cos(t * Math.PI / 2)), y(t)]) }
  for (let i = 1; i < 4; i++) pts.push([r, s + (b - s) * i / 3])
  return pts
}
const poly = (pts) => `polygon(${pts.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(', ')})`
const pathOf = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ')
const RECT = { l: 0, r: 100, s: 0, a: 0 }
const ARCH_M = { l: 6, r: 94, s: 33, a: 7 }
const ARCH_D = { l: 31, r: 69, s: 36, a: 6 }

function useCountdown(datetime) {
  const target = toInstant(datetime).getTime()
  const calc = () => {
    const ms = Math.max(0, target - Date.now())
    return { done: ms === 0, d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60 }
  }
  const [t, setT] = useState(calc)
  useEffect(() => { const id = setInterval(() => setT(calc()), 1000); return () => clearInterval(id) }, [target]) // eslint-disable-line
  return t
}

/* ---------- pieces ---------- */
function Stars() {
  const stars = useMemo(() => {
    const r = rng(77)
    return Array.from({ length: 38 }, (_, i) => ({
      x: r() * 100, y: Math.pow(r(), 1.6) * 48, s: .8 + Math.pow(r(), 3) * 2.2, d: r() * 4, t: 2.5 + r() * 4, flare: i % 13 === 0,
    }))
  }, [])
  return (
    <div className="dx-stars" aria-hidden="true">
      {stars.map((s, i) => (
        <i key={i} className={`dx-star ${s.flare ? 'flare' : ''}`}
          style={{ left: `${s.x}%`, top: `${s.y}%`, '--s': `${s.flare ? 2.6 : s.s}px`, animationDelay: `${-s.d}s`, animationDuration: `${s.t}s` }} />
      ))}
    </div>
  )
}

const SunIcon = ({ className = '' }) => (
  <svg viewBox="0 0 48 48" className={`dx-sun-ico ${className}`} aria-hidden="true">
    <g className="dx-sun-rays">
      {Array.from({ length: 9 }, (_, i) => {
        const a = Math.PI + (i / 8) * Math.PI
        return <line key={i} x1={24 + Math.cos(a) * 13} y1={30 + Math.sin(a) * 13} x2={24 + Math.cos(a) * 18} y2={30 + Math.sin(a) * 18} />
      })}
    </g>
    <path d="M15 30a9 9 0 0 1 18 0" className="dx-sun-disc" />
    <path d="M6 30h36M12 35h24" />
  </svg>
)

const WISPS = [
  'M92 300 C 70 240, 122 205, 98 150 S 78 60, 104 6',
  'M112 300 C 132 250, 88 200, 116 140 S 128 70, 110 10',
  'M80 300 C 98 260, 64 214, 86 168 S 70 90, 88 40',
]
/** Bug': har bir tutam filtrlangan SVG-rasm (bir marta rasterlanadi), faqat transform/opacity harakatlanadi. */
const WISP_IMG = WISPS.map((d, i) => {
  const w = [24, 18, 14][i]
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='-60 -20 320 340'><filter id='f' x='-60%' y='-20%' width='220%' height='140%'><feTurbulence type='fractalNoise' baseFrequency='.013 .035' numOctaves='2' seed='${4 + i * 7}'/><feDisplacementMap in='SourceGraphic' scale='26'/><feGaussianBlur stdDeviation='7'/></filter><path d='${d}' fill='none' stroke='rgba(255,255,255,.7)' stroke-width='${w}' stroke-linecap='round' filter='url(#f)'/></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
})
function Steam({ className = '' }) {
  return (
    <div className={`dx-steam ${className}`} aria-hidden="true">
      {WISP_IMG.map((src, i) => <img key={i} src={src} alt="" className={`dx-wisp w${i + 1}`} draggable={false} />)}
    </div>
  )
}

/* ---------- choy qaytarish: choynakni bosasiz — choy uch marta quyilib, qaytariladi ---------- */
const CHOY_STEPS = [
  'Choynakni bosing — choyni qaytaramiz',
  'Bir — choy qaytarildi',
  'Ikki — yana bir bor qaytarildi',
  'Uch — choy damlandi! Birinchi piyola sizga.',
]
function ChoyScene() {
  const ref = useRef(null)
  const [n, setN] = useState(0)
  const busy = useRef(false)
  const [pouring, setPouring] = useState(false)
  const pour = () => {
    if (busy.current || n >= 3) return
    const next = n + 1
    const el = ref.current
    if (!el || reduceMotion()) { setN(next); return }
    busy.current = true
    setPouring(true)
    const q = gsap.utils.selector(el)
    const full = next === 3
    const tl = gsap.timeline({ onComplete: () => { busy.current = false; setPouring(false) } })
    tl.to(q('.dx-pot'), { rotation: -32, duration: .55, ease: 'power2.inOut', svgOrigin: '186 120' })
      .fromTo(q('.dx-stream'), { strokeDashoffset: 260, opacity: 1 }, { strokeDashoffset: 0, duration: .45, ease: 'power1.in' })
      .to(q('.dx-tea'), { attr: { y: full ? 196 : 214 }, duration: full ? 1.1 : .7, ease: 'power1.out' }, '-=.1')
      .to(q('.dx-stream'), { strokeDashoffset: -260, duration: .4, ease: 'power1.out' })
      .to(q('.dx-pot'), { rotation: 0, duration: .6, ease: 'power2.inOut', svgOrigin: '186 120' }, '-=.25')
      .call(() => setN(next))
    if (!full) tl.to(q('.dx-tea'), { attr: { y: 236 }, duration: .6, ease: 'power1.in' }, '+=.15')
    else tl.fromTo(q('.dx-cup-steam path'), { opacity: 0, y: 8 }, { opacity: .7, y: 0, duration: 1, stagger: .15, ease: 'power2.out' })
  }
  return (
    <div ref={ref} className={`dx-choy ${n >= 3 ? 'done' : ''} ${pouring ? 'pouring' : ''}`}>
      <button type="button" className="dx-choy-btn" onClick={pour} disabled={n >= 3} aria-label="Choy quyish">
        <svg viewBox="0 0 320 250" className="dx-choy-svg" aria-hidden="true">
          <defs>
            <pattern id="dxPaxta" width="22" height="22" patternUnits="userSpaceOnUse">
              <rect width="22" height="22" fill="#f8f4ea" />
              <g fill="#1d4f8f">
                <circle cx="11" cy="7" r="2.6" /><circle cx="7.2" cy="11.5" r="2.6" /><circle cx="14.8" cy="11.5" r="2.6" />
                <path d="M11 13 L11 19" stroke="#1d4f8f" strokeWidth="1.1" />
                <path d="M11 17 q-3 -1 -4 -4 q3 0 4 4z M11 17 q3 -1 4 -4 q-3 0 -4 4z" />
              </g>
              <circle cx="0" cy="0" r="1.2" fill="#e3a43a" /><circle cx="22" cy="22" r="1.2" fill="#e3a43a" />
            </pattern>
            <clipPath id="dxCupClip"><path d="M58 176 Q60 234 112 236 Q164 234 166 176 Z" /></clipPath>
            <linearGradient id="dxTeaG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d79a3c" /><stop offset="1" stopColor="#8a4b12" /></linearGradient>
          </defs>
          {/* stream */}
          <path className="dx-stream" d="M140 104 C 128 130, 120 160, 114 200" fill="none" stroke="#c98a2f" strokeWidth="4.5" strokeLinecap="round" strokeDasharray="260" strokeDashoffset="260" opacity="0" />
          {/* teapot */}
          <g className="dx-pot-wrap"><g className="dx-pot"><g transform="translate(400 0) scale(-1 1)">
            <path d="M236 92 C 252 86, 262 80, 268 92 C 262 96, 254 100, 242 108 Z" fill="url(#dxPaxta)" stroke="#1d4f8f" strokeWidth="2" />
            <path d="M160 92 C 140 92, 132 118, 150 136" fill="none" stroke="#1d4f8f" strokeWidth="7" strokeLinecap="round" />
            <ellipse cx="200" cy="112" rx="50" ry="40" fill="url(#dxPaxta)" stroke="#1d4f8f" strokeWidth="2.2" />
            <path d="M166 82 Q200 64 234 82" fill="#1d4f8f" />
            <ellipse cx="200" cy="80" rx="22" ry="6" fill="#f8f4ea" stroke="#1d4f8f" strokeWidth="2" />
            <circle cx="200" cy="70" r="5" fill="#e3a43a" stroke="#1d4f8f" strokeWidth="1.6" />
            <path d="M152 118 Q200 128 248 118" fill="none" stroke="#e3a43a" strokeWidth="2.4" />
          </g></g></g>
          {/* cup (piyola) */}
          <ellipse cx="112" cy="240" rx="40" ry="6" fill="rgba(0,0,0,.25)" />
          <g clipPath="url(#dxCupClip)">
            <rect x="50" y="170" width="124" height="70" fill="url(#dxPaxta)" />
            <rect className="dx-tea" x="50" y="236" width="124" height="70" fill="url(#dxTeaG)" />
          </g>
          <path d="M58 176 Q60 234 112 236 Q164 234 166 176 Z" fill="none" stroke="#1d4f8f" strokeWidth="2.2" />
          <ellipse cx="112" cy="176" rx="54" ry="8" fill="none" stroke="#e3a43a" strokeWidth="2.4" />
          <g className="dx-cup-steam" fill="none" stroke="rgba(251,243,227,.75)" strokeWidth="2.4" strokeLinecap="round">
            <path d="M96 160 q-8 -12 0 -24 q8 -12 0 -24" opacity="0" />
            <path d="M114 156 q-8 -12 0 -24 q8 -12 0 -24" opacity="0" />
            <path d="M132 160 q-8 -12 0 -24 q8 -12 0 -24" opacity="0" />
          </g>
        </svg>
      </button>
      <div className="dx-choy-meta">
        <div className="dx-choy-dots" aria-hidden="true">{[1, 2, 3].map(i => <i key={i} className={n >= i ? 'on' : ''} />)}</div>
        <p className="dx-choy-say" aria-live="polite">{CHOY_STEPS[n]}</p>
        <p className="dx-choy-note">Qadimiy odat: choy uch marta qaytarilsa, yaxshi damlanadi — mehmonga esa eng birinchi piyola tutiladi.</p>
      </div>
    </div>
  )
}

function IkatStrip({ src, seed = 3, tilt = -1.2, className = '' }) {
  const paper = useMemo(() => tornMask(seed, 12), [seed])
  const cloth = useMemo(() => tornMask(seed + 11, 9), [seed])
  return (
    <div className={`dx-ikat ${className}`} style={{ '--tilt': `${tilt}deg` }} aria-hidden="true">
      <div className="dx-ikat-paper" style={{ WebkitMaskImage: paper, maskImage: paper }}>
        <div className="dx-ikat-cloth" style={{ WebkitMaskImage: cloth, maskImage: cloth }}>
          <Photo src={src} w={1600} className="dx-ikat-img" />
        </div>
      </div>
    </div>
  )
}

function Rosette() {
  return (
    <svg viewBox="0 0 240 24" className="dx-rule" aria-hidden="true">
      <path d="M0 12h96M144 12h96" />
      <g transform="translate(120 12)">
        {Array.from({ length: 8 }, (_, i) => <ellipse key={i} rx="3" ry="9" transform={`rotate(${i * 22.5}) translate(0 -1)`} />)}
        <circle r="2.4" className="dot" />
      </g>
    </svg>
  )
}

function Countdown({ datetime }) {
  const t = useCountdown(datetime)
  if (t.done) return <p className="dx-cd-done">Nahor oshi bo'lib o'tdi. Tashrifingiz uchun rahmat!</p>
  const units = [[t.d, 'kun'], [t.h, 'soat'], [t.m, 'daqiqa'], [t.s, 'soniya']]
  return (
    <div className="dx-cd" role="timer" aria-label={`${t.d} kun ${t.h} soat ${t.m} daqiqa qoldi`}>
      {units.map(([v, l], i) => (
        <div className="dx-cd-u" key={l}>
          <b key={i === 3 ? v : undefined} className={i === 3 ? 'tick' : ''}>{String(v).padStart(2, '0')}</b>
          <span>{l}</span>
        </div>
      ))}
    </div>
  )
}

function MusicSun({ music }) {
  if (!music.has) return null
  return (
    <button type="button" className={`dx-music ${music.playing ? 'on' : ''}`} onClick={music.toggle}
      aria-label={music.playing ? "Musiqani to'xtatish" : 'Musiqani yoqish'}>
      <SunIcon />
      <span className="dx-music-bars" aria-hidden="true"><i /><i /><i /></span>
    </button>
  )
}

/* ================================================================== */
export default function Dasturxon({ inv, preview = false, embed = false }) {
  useFonts(gfonts('Prata', 'Onest:wght@300;400;500;600;700'))
  const root = useRef(null)
  const gate = useRef(null)
  const [open, setOpen] = useGateState(preview)
  const [opening, setOpening] = useState(false)
  const music = useMusic(inv.music, embed)
  useSmoothScroll(open && !embed)

  const f = formatDate(inv.datetime)
  const g = inv.gallery || []
  const names = inv.names || []
  const nameKey = names.join('|')
  const feat = inv.features || {}

  const ARCH = useMemo(() => ({
    rect: poly(archPts(RECT)), m: poly(archPts(ARCH_M)), d: poly(archPts(ARCH_D)),
    lineM: pathOf(archPts({ ...ARCH_M, l: ARCH_M.l - 2.2, r: ARCH_M.r + 2.2, a: ARCH_M.a - 2.2 })),
    lineD: pathOf(archPts({ ...ARCH_D, l: ARCH_D.l - 1.1, r: ARCH_D.r + 1.1, a: ARCH_D.a - 2.4 })),
  }), [])

  /* ---------- gate: sunrise ---------- */
  const startDawn = () => {
    if (opening) return
    setOpening(true)
    music.play()
    const el = gate.current
    if (!el || reduceMotion()) { setOpen(true); return }
    const q = gsap.utils.selector(el)
    gsap.timeline({ onComplete: () => setOpen(true) })
      .to(q('.dx-gate-copy > *'), { y: -24, opacity: 0, duration: .7, stagger: .06, ease: 'power2.in' }, 0)
      .to(q('.dx-star'), { opacity: 0, duration: .9, stagger: { each: .02, from: 'random' }, ease: 'power1.in' }, .1)
      .to(q('.dx-night'), { opacity: .16, duration: 2.3, ease: 'power2.inOut' }, .2)
      .fromTo(q('.dx-bloom'), { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.6, ease: 'power2.out' }, .35)
      .to(q('.dx-warm'), { opacity: 1, duration: 1.3, ease: 'power2.out' }, .5)
      .to(q('.dx-rays'), { opacity: .9, rotate: 6, duration: 1.4, ease: 'power2.out' }, .7)
      .fromTo(q('.dx-sweep'), { xPercent: -140 }, { xPercent: 260, duration: 2, ease: 'power2.inOut' }, .6)
      .to(q('.dx-gate-img'), { scale: 1, duration: 2.8, ease: 'power2.out' }, 0)
      .to(q('.dx-warm'), { opacity: .55, duration: .9, ease: 'power1.inOut' }, 1.9)
      .to(q('.dx-rays'), { opacity: .35, rotate: 0, duration: .9 }, 2.0)
      .to(q('.dx-bloom'), { opacity: 0, duration: .8 }, 2.0)
      .to(el, { opacity: 0, duration: .6, ease: 'power1.inOut' }, 2.55)
  }

  /* ---------- hero intro + scroll dawn ---------- */
  useIso(() => {
    const el = root.current
    if (!el || !open) return
    if (reduceMotion()) return
    const q = gsap.utils.selector(el)
    const splits = []
    const ctx = gsap.context(() => {
      const nm = el.querySelector('.dx-names')
      if (nm) {
        const sp = new SplitText(nm, { type: 'words,chars', wordsClass: 'dx-wd', charsClass: 'dx-ch' }); splits.push(sp)
        gsap.from(sp.chars, { yPercent: 110, opacity: 0, duration: 1.1, stagger: .035, ease: 'power3.out', delay: .25 })
      }
      gsap.from(q('.dx-hero-copy .dx-in'), { y: 26, opacity: 0, duration: 1.1, stagger: .12, ease: 'power3.out', delay: .1 })
      gsap.from(q('.dx-dial-bg'), { drawSVG: 0, duration: 1.4, ease: 'power2.out', delay: .2 })

      // scroll-scrubbed dawn
      const sun = el.querySelector('.dx-dial-sun')
      const R = 120, cx = 140, cy = 140
      const placeSun = (p) => {
        const th = Math.PI * (1 - p)
        sun?.setAttribute('transform', `translate(${(cx + R * Math.cos(th)).toFixed(2)} ${(cy - R * Math.sin(th)).toFixed(2)})`)
      }
      placeSun(0)
      const mm = gsap.matchMedia()
      mm.add({ desk: '(min-width: 900px)', mob: '(max-width: 899.98px)' }, (c) => {
        const target = c.conditions.desk ? ARCH.d : ARCH.m
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: q('.dx-hero')[0], start: 'top top', end: 'bottom bottom', scrub: .7 },
        })
        const sunP = { p: 0 }
        tl.fromTo(q('.dx-arch'), { clipPath: ARCH.rect }, { clipPath: target, duration: .55, ease: 'power1.inOut' }, 0)
          .fromTo(q('.dx-arch-img'), { scale: 1.06 }, { scale: 1.16, duration: 1 }, 0)
          .to(q('.dx-hero .dx-night'), { opacity: 0, duration: .6 }, 0)
          .to(q('.dx-hero .dx-warm'), { opacity: .12, duration: 1 }, 0)
          .to(q('.dx-hero .dx-rays'), { opacity: 0, rotate: -8, duration: .8 }, 0)
          .fromTo(q('.dx-hero .dx-sweep'), { xPercent: -140 }, { xPercent: 260, duration: .9 }, .05)
          .fromTo(q('.dx-dial-fill'), { drawSVG: '0%' }, { drawSVG: '100%', duration: .9 }, 0)
          .to(sunP, { p: 1, duration: .9, onUpdate: () => placeSun(sunP.p) }, 0)
          .to(q('.dx-cue'), { opacity: 0, y: 20, duration: .1 }, 0)
          .fromTo(q(c.conditions.desk ? '.dx-arch-line.d' : '.dx-arch-line.m'), { drawSVG: '50% 50%' }, { drawSVG: '0% 100%', duration: .35 }, .45)
        if (c.conditions.desk) tl.from(q('.dx-side > *'), { y: 40, opacity: 0, stagger: .04, duration: .3, ease: 'power2.out' }, .5)
        tl.to({}, { duration: .1 })
      })

      // Osh: plate spins a little more with scroll, stamp presses in
      gsap.to(q('.dx-plov-turn'), { rotate: 120, ease: 'none', scrollTrigger: { trigger: q('.dx-osh')[0], start: 'top bottom', end: 'bottom top', scrub: true } })
      gsap.from(q('.dx-stamp'), {
        scale: 1.9, rotate: -40, opacity: 0, duration: .9, ease: 'back.out(1.6)',
        scrollTrigger: { trigger: q('.dx-bowl')[0], start: 'top 55%', once: true },
        onComplete: () => gsap.fromTo(q('.dx-bowl-in'), { x: -3 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' }),
      })
      gsap.from(q('.dx-bowl-in'), { scale: .86, opacity: 0, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: q('.dx-bowl')[0], start: 'top 80%', once: true } })

      // ikat strips drift horizontally
      q('.dx-ikat-img').forEach((n, i) => {
        gsap.fromTo(n, { xPercent: i % 2 ? -6 : 0 }, { xPercent: i % 2 ? 0 : -6, ease: 'none', scrollTrigger: { trigger: n.closest('.dx-ikat'), start: 'top bottom', end: 'bottom top', scrub: true } })
      })

      // photo parallax
      q('[data-dx-par]').forEach((n) => {
        const s = parseFloat(n.dataset.dxPar)
        gsap.fromTo(n, { yPercent: -s }, { yPercent: s, ease: 'none', scrollTrigger: { trigger: n.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } })
      })

      // countdown arch panel rises
      gsap.from(q('.dx-glass'), { y: 80, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: q('.dx-sana')[0], start: 'top 65%', once: true } })

      gsap.from(q('.dx-board'), { y: 60, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: q('.dx-board')[0], start: 'top 85%', once: true } })

      // generic reveals
      q('.dx-rv').forEach((n) => gsap.from(n, { y: 44, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: n, start: 'top 88%', once: true } }))

      // ending: text over samovar
      gsap.from(q('.dx-end-copy > *'), { y: 40, opacity: 0, duration: 1.2, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: q('.dx-end')[0], start: 'top 55%', once: true } })
    }, el)
    return () => { ctx.revert(); splits.forEach(s => s.revert()) }
  }, [open, nameKey])


  return (
    <div ref={root} className={`invite t-dasturxon ${open ? 'is-open' : ''}`}>
      {/* ============ GATE ============ */}
      {!open && (
        <div ref={gate} className="dx-gate" role="dialog" aria-label="Taklifnoma">
          <div className="dx-gate-photo">
            <Photo src={inv.cover} w={2000} eager className="dx-gate-img" alt="" />
            <div className="dx-night" />
            <div className="dx-warm" />
            <div className="dx-rays" />
            <div className="dx-bloom" />
            <div className="dx-sweep" />
          </div>
          <Stars />
          <div className="dx-gate-shade" />
          <div className="dx-gate-copy">
            <p className="dx-gate-eye">{inv.hosts} · {inv.eventLabel}</p>
            <h1 className="dx-gate-title">Tong otmoqda</h1>
            <p className="dx-gate-sub">{f.day}-{f.month}, {f.weekday.toLowerCase()} · soat {f.time}</p>
            <button type="button" data-open className="dx-gate-btn" onClick={startDawn} disabled={opening}>
              <SunIcon />
              <span>Tongni boshlash</span>
            </button>
          </div>
        </div>
      )}

      <main className="dx-main" aria-hidden={!open}>
        {/* ============ HERO: scroll-scrubbed dawn ============ */}
        <section className="dx-hero">
          <div className="dx-stage">
            <div className="dx-paper" style={{ '--paper': `url(${img(PHOTOS.parchment, 1400)})` }} aria-hidden="true" />
            <div className="dx-side dx-side-l" aria-hidden="true">
              <span className="dx-kicker">{inv.eventLabel}</span>
              <p className="dx-side-big">Tong<br />saharda</p>
              <p className="dx-side-sm">{inv.hosts}<br />taklif qiladi</p>
            </div>
            <div className="dx-side dx-side-r" aria-hidden="true">
              <span className="dx-kicker">{f.weekday}</span>
              <p className="dx-side-big"><span className="num">{f.day}</span> {f.month}</p>
              <p className="dx-side-sm">{inv.venue?.name}<br />{inv.venue?.address}</p>
            </div>

            <div className="dx-arch">
              <Photo src={inv.cover} w={2000} eager className="dx-arch-img" alt="Registon maydoni" />
              <div className="dx-night" />
              <div className="dx-warm" />
              <div className="dx-rays" />
              <div className="dx-sweep" />
              <div className="dx-scrim" />
            </div>
            <svg className="dx-arch-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path className="dx-arch-line m" d={ARCH.lineM} vectorEffect="non-scaling-stroke" />
              <path className="dx-arch-line d" d={ARCH.lineD} vectorEffect="non-scaling-stroke" />
            </svg>

            <div className="dx-hero-copy">
              <p className="dx-eye dx-in dx-mob">{inv.eventLabel} · {inv.hosts}</p>
              <div className="dx-dial dx-in">
                <svg viewBox="0 0 280 160" aria-hidden="true">
                  <path className="dx-dial-bg" d="M20 140 A120 120 0 0 1 260 140" />
                  <path className="dx-dial-fill" d="M20 140 A120 120 0 0 1 260 140" />
                  {Array.from({ length: 13 }, (_, i) => {
                    const a = Math.PI * (1 - i / 12)
                    return <line key={i} className="dx-dial-tick" x1={140 + 128 * Math.cos(a)} y1={140 - 128 * Math.sin(a)} x2={140 + (i % 3 ? 132 : 137) * Math.cos(a)} y2={140 - (i % 3 ? 132 : 137) * Math.sin(a)} />
                  })}
                  <line x1="0" y1="140" x2="280" y2="140" className="dx-dial-horizon" />
                  <g className="dx-dial-sun" transform="translate(260 140)">
                    <circle r="11" className="halo" />
                    <circle r="5.5" className="core" />
                  </g>
                </svg>
                <div className="dx-dial-time">
                  <span className="dx-dial-lbl">Nahor</span>
                  <b>{f.time}</b>
                </div>
                <span className="dx-dial-end l">bomdod</span>
                <span className="dx-dial-end r">osh</span>
              </div>
              <h1 key={nameKey} className="dx-names">
                {names.length > 1 ? <>{names[0]} <em>&amp;</em> {names[1]}</> : names[0]}
              </h1>
              <p className="dx-date dx-in">{f.day}-{f.month}, {f.year} <i>·</i> {f.weekday}</p>
            </div>
            <div className="dx-cue" aria-hidden="true"><span>Tong otishini kuzating</span><i /></div>
          </div>
        </section>

        {/* ============ SALOM ============ */}
        <section className="dx-salom">
          <div className="dx-wrap dx-salom-grid">
            <div className="dx-salom-head dx-rv">
              <p className="dx-kicker">{inv.greeting}</p>
              <h2 className="dx-h2">Dasturxonimiz<br />sizga <em>ochiq</em></h2>
              <Rosette />
            </div>
            <div className="dx-salom-body">
              <ScrubText text={inv.message} className="dx-msg" />
              <p className="dx-sign dx-rv"><span>Hurmat bilan,</span> {inv.hosts}</p>
            </div>
          </div>
        </section>

        <IkatStrip src={g[3]} seed={5} tilt={-1.4} />

        {/* ============ OSH TAYYOR ============ */}
        <section className="dx-osh">
          <div className="dx-wrap dx-osh-grid">
            <div className="dx-osh-head dx-rv">
              <p className="dx-kicker">{f.time} · Nahor oshi tortiladi</p>
              <h2 className="dx-h2 big">Osh tayyor</h2>
            </div>
            <figure className="dx-bowl">
              <div className="dx-bowl-in">
                <div className="dx-bowl-ring" aria-hidden="true" />
                <div className="dx-bowl-photo"><Photo src={g[5]} w={1100} alt="Rishton kosasi" /></div>
                <div className="dx-plov">
                  <div className="dx-plov-turn"><Photo src={g[0]} w={900} alt="Lagandagi palov" className="dx-plov-img" /></div>
                </div>
                <Steam />
              </div>
              <div className="dx-stamp" aria-hidden="true">
                <div className="dx-stamp-in" style={{ WebkitMaskImage: SCALLOP, maskImage: SCALLOP }}>
                  <Photo src={g[4]} w={600} className="dx-stamp-img" />
                  <svg viewBox="0 0 200 200" className="dx-stamp-ring">
                    <defs><path id="dxStampP" d="M100 100 m-74 0 a74 74 0 1 1 148 0 a74 74 0 1 1 -148 0" /></defs>
                    <circle cx="100" cy="100" r="60" className="dx-stamp-perf" />
                    <text><textPath href="#dxStampP">ISSIQ NON · BARAKA · DASTURXON · ISSIQ NON · BARAKA ·</textPath></text>
                  </svg>
                </div>
              </div>
              <figcaption className="dx-cap">Rishton kosasi · birinchi lagan</figcaption>
            </figure>
            <div className="dx-osh-text dx-rv">
              <p className="dx-lede">Saharda qozonga o't yoqiladi, tong otishi bilan birinchi lagan dasturxonga tortiladi.</p>
              <p className="dx-body">Sabzi oltindek qovurilgan, guruch donador, go'sht yumshoq — oshpazimiz qozonni siz uchun damlaydi. Issiq non va ko'k choy esa allaqachon dasturxonda.</p>
            </div>
          </div>
        </section>

        {/* ============ SANA + COUNTDOWN (tile + frosted glass) ============ */}
        <section className="dx-sana">
          <div className="dx-sana-bg"><Photo src={g[2]} w={1800} data-dx-par="8" alt="" /></div>
          <div className="dx-sana-shade" aria-hidden="true" />
          <div className="dx-glass">
            <p className="dx-kicker light">Nahor oshigacha</p>
            <div className="dx-big-date">
              <span className="d">{f.dd}</span>
              <span className="m">{f.month}<br /><small>{f.year} · {f.weekday}</small></span>
            </div>
            <p className="dx-at">Soat <b>{f.time}</b> da, tong otishi bilan</p>
            {feat.countdown !== false && <Countdown datetime={inv.datetime} />}
            <CalendarButton inv={inv} className="dx-cal" />
          </div>
        </section>

        {/* ============ CHOY: interaktiv "choy qaytarish" ============ */}
        <section className="dx-menu">
          <div className="dx-board" style={{ '--board': `url(${img(PHOTOS.blackPaper, 1200)})` }}>
            <div className="dx-board-photo">
              <Photo src={g[1]} w={1200} alt="Mayizli palov" data-dx-par="10" />
            </div>
            <div className="dx-board-body">
              <p className="dx-kicker sun">Choyxona taxtasi · {f.day}-{f.month}</p>
              <h2 className="dx-board-title">Bir piyola choy</h2>
              <ChoyScene />
              <p className="dx-board-foot">Ko'k choy · issiq non · holva — <em>beminnat</em></p>
            </div>
          </div>
        </section>

        {/* ============ VENUE ============ */}
        <section className="dx-venue">
          <div className="dx-venue-photo">
            <Photo src={g[7]} w={1800} alt="Samarqand gumbazi" data-dx-par="7" />
            <div className="dx-venue-copy">
              <p className="dx-kicker light">Manzil</p>
              <h2 className="dx-h2 light">{inv.venue?.name}</h2>
              <p>{inv.venue?.address}</p>
            </div>
          </div>
          <div className="dx-venue-map dx-rv"><MapCard inv={inv} /></div>
        </section>

        <IkatStrip src={g[3]} seed={19} tilt={1.1} />

        {/* ============ RSVP ============ */}
        {feat.rsvp !== false && (
          <section className="dx-rsvp">
            <div className="dx-wrap dx-form-grid">
              <div className="dx-form-head dx-rv">
                <p className="dx-kicker">Javobingiz</p>
                <h2 className="dx-h2">Joy band qilish</h2>
                <p className="dx-body">Dasturxondan sizga joy hozirlab qo'yamiz. Kelish-kelmasligingizni oldindan bildirsangiz, xursand bo'lamiz.</p>
              </div>
              <div className="dx-rv">
                <Rsvp inv={inv} confettiColors={['#1d4f8f', '#2aa5a0', '#e3a43a', '#f3ead9']} />
              </div>
            </div>
          </section>
        )}

        {/* ============ WISHES ============ */}
        {feat.wishes !== false && (
          <section className="dx-wishes" style={{ '--tile': `url(${img(g[2], 600)})` }}>
            <div className="dx-wrap dx-form-grid">
              <div className="dx-form-head dx-rv">
                <p className="dx-kicker">Yosh oilaga</p>
                <h2 className="dx-h2">Duolar</h2>
                <p className="dx-body">Bir og'iz duo — eng qimmatli sovg'a. Tilaklaringizni shu yerda qoldiring.</p>
              </div>
              <div className="dx-rv"><WishStack inv={inv} initial={inv.demo ? SAMPLE_WISHES : []} /></div>
            </div>
          </section>
        )}

        {/* ============ ENDING: samovar ============ */}
        <section className="dx-end">
          <Photo src={g[6]} w={1800} alt="Samovar va choynak" className="dx-end-img" data-dx-par="6" />
          <div className="dx-end-shade" aria-hidden="true" />
          <Steam className="end" />
          <div className="dx-end-copy">
            <p className="dx-kicker sun">{f.day}-{f.month} · {f.time}</p>
            <h2 className="dx-end-title">Choy tayyor,<br />sizni kutamiz</h2>
            <p className="dx-end-sub">{inv.hosts}</p>
          </div>
        </section>
        <InviteCredit inv={inv} className="dx-credit" />
      </main>

      {open && <MusicSun music={music} />}
      <div className="dx-grain" aria-hidden="true" />
    </div>
  )
}
