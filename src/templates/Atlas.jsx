import { useEffect, useMemo, useRef, useState } from 'react'
import './atlas.css'
import { formatDate } from '../lib/date.js'
import { SAMPLE_WISHES } from '../data/invitations.js'
import {
  CalendarButton, GoldText, Grain, InviteCredit, MapCard, Photo, Rsvp, ScrubText, WishStack,
  gfonts, gsap, img, isLite, reduceMotion, ScrollTrigger, SplitText, useFonts, useGateState, useIso, useMusic, useSmoothScroll,
} from '../components/fx.jsx'

/*
 * Atlas — Samarqand ipagi va koshinlar.
 * Gate: atlas-ipak parda ikki tomonga yig'iladi, ostidan koshin peshtoqi ichidagi ismlar ochiladi.
 * Signature: (1) skroll bilan o'zi tikiladigan oltin suzani medalyoni; (2) sanani tashkil qiladigan koshin mozaikasi.
 */

const FONTS = gfonts(
  'Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600',
  'Cinzel:wght@400;500;600',
  'Jost:wght@300;400;500',
)

const U = (id) => `https://images.unsplash.com/photo-${id}`
// Hammasi Unsplash (bepul litsenziya), mavjudligi tekshirilgan
const P = {
  registan: U('1787472259538-4fd24f93996c'), // Registon — ochiq yog'och eshik orqali
  night: U('1677156811762-842312963ecd'), // tungi yoritilgan madrasa
  ceiling: U('1626552727238-473e25d1a0a5'), // ko'k-oltin naqshli shift
  arch: U('1742973266616-ef8326e37049'), // koshinli ravoq
  door: U('1790781717139-f13f59799085'), // o'ymakor eshik va koshin
  suzani: U('1791598639026-5e5923dba4e7'), // suzani kashtasi
  suzani2: U('1791598639280-8bdfc18b8dca'), // qizil suzani guli
  gold: U('1763400234383-8b9ecbb9c043'), // oltin kashta
  pom: U('1654648742474-7f22ca616d0b'), // anor donalari
  rings: U('1622398925373-3f91b1e275f5'), // nikoh uzuklari
  hands: U('1520854221256-17451cc331bf'), // qo'llar
}

const C = { indigo: '#151a44', night: '#0b0e2a', cobalt: '#22408f', turq: '#2f9fb4', pom: '#9b1d33', gold: '#c9a24b', goldL: '#ecd394', ivory: '#f4ecdc' }

/* ------------------------------------------------------------------ */
/* Atlas (ikat) matosi — pog'onali "abr" chegarali naqsh, bir marta rasm sifatida   */
/* ------------------------------------------------------------------ */
function ikat(seed = 3) {
  let a = seed
  const r = () => { a = (a * 16807) % 2147483647; return a / 2147483647 }
  const W = 160, H = 240, step = 5
  const shape = (cx, cy, hw, hh, fill, jit) => {
    let d = ''
    for (let y = -hh; y < hh; y += step) {
      const k = 1 - Math.abs(y + step / 2) / hh
      const w = Math.max(0, hw * k + (r() - .5) * jit)
      if (w < 1) continue
      const x0 = cx - w + (r() - .5) * jit * .6
      d += `M${x0.toFixed(1)} ${(cy + y).toFixed(1)}h${(w * 2).toFixed(1)}v${step + .4}h-${(w * 2).toFixed(1)}z`
    }
    return `<path d='${d}' fill='${fill}'/>`
  }
  const motif = (cx, cy) =>
    shape(cx, cy, 62, 104, C.gold, 12) +
    shape(cx, cy, 48, 86, C.pom, 10) +
    shape(cx, cy, 30, 60, C.ivory, 8) +
    shape(cx, cy, 16, 34, C.indigo, 6) +
    shape(cx, cy, 6, 14, C.goldL, 3)
  let s = `<rect width='${W}' height='${H}' fill='${C.indigo}'/>`
  s += `<rect x='0' width='10' height='${H}' fill='${C.pom}' opacity='.55'/><rect x='150' width='10' height='${H}' fill='${C.pom}' opacity='.55'/>`
  s += motif(80, 120) + motif(0, 0) + motif(160, 0) + motif(0, 240) + motif(160, 240)
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${W}' height='${H}' viewBox='0 0 ${W} ${H}'><filter id='b'><feGaussianBlur stdDeviation='.7'/></filter><g filter='url(#b)'>${s}</g></svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}
const IKAT = ikat(3)

/* ------------------------------------------------------------------ */
/* Koshin (girih) — 8 qirrali yulduzli plitka                          */
/* ------------------------------------------------------------------ */
function TileDefs() {
  return (
    <svg className="at-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="atGirih" width="40" height="40" patternUnits="userSpaceOnUse">
          <rect width="40" height="40" fill={C.cobalt} />
          <path d="M20 4 L24 12 L33 9 L30 18 L38 22 L30 26 L33 35 L24 32 L20 40 L16 32 L7 35 L10 26 L2 22 L10 18 L7 9 L16 12 Z" transform="translate(0 -2)" fill={C.turq} />
          <path d="M20 11 L23 17 L29 20 L23 23 L20 29 L17 23 L11 20 L17 17 Z" fill={C.ivory} />
          <circle cx="20" cy="20" r="2.4" fill={C.gold} />
          <path d="M0 0 L6 0 L0 6Z M40 0 L34 0 L40 6Z M0 40 L6 40 L0 34Z M40 40 L34 40 L40 34Z" fill={C.ivory} opacity=".9" />
          <path d="M20 4 L24 12 L33 9 L30 18 L38 22 L30 26 L33 35 L24 32 L20 40 L16 32 L7 35 L10 26 L2 22 L10 18 L7 9 L16 12 Z" transform="translate(0 -2)" fill="none" stroke={C.gold} strokeWidth=".8" />
        </pattern>
        <linearGradient id="atGoldG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8a6a2a" /><stop offset=".35" stopColor="#f3dc9a" /><stop offset=".6" stopColor="#b8913f" /><stop offset="1" stopColor="#f6e7b8" />
        </linearGradient>
      </defs>
    </svg>
  )
}

// Peshtoq (ravoq) shakli: tashqi va ichki chiziq
const ARCH_OUT = 'M0 640 V262 C0 132 118 52 200 0 C282 52 400 132 400 262 V640'
const ARCH_IN = 'M26 640 V268 C26 152 128 82 200 34 C272 82 374 152 374 268 V640'
const ARCH_BAND = `${ARCH_OUT} Z ${ARCH_IN} Z`

/* ------------------------------------------------------------------ */
/* Suzani medalyoni — skroll bilan o'zi tikiladi                        */
/* ------------------------------------------------------------------ */
function medallionPaths() {
  const out = []
  const cx = 200, cy = 200
  const pt = (r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)]
  const f = (p) => p.map(v => v.toFixed(1)).join(' ')
  // markaziy rozetka
  out.push(`M${cx - 18} ${cy} a18 18 0 1 0 36 0 a18 18 0 1 0 -36 0`)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    const [x1, y1] = pt(24, a - .32), [x2, y2] = pt(24, a + .32)
    const [tx, ty] = pt(78, a), [c1x, c1y] = pt(66, a - .5), [c2x, c2y] = pt(66, a + .5)
    out.push(`M${f([x1, y1])} Q${f([c1x, c1y])} ${f([tx, ty])} Q${f([c2x, c2y])} ${f([x2, y2])}`)
    // ichki tomir
    const [m1x, m1y] = pt(30, a), [m2x, m2y] = pt(62, a)
    out.push(`M${f([m1x, m1y])} L${f([m2x, m2y])}`)
  }
  // halqa
  out.push(`M${cx - 96} ${cy} a96 96 0 1 0 192 0 a96 96 0 1 0 -192 0`)
  // tashqi barglar va jingalaklar
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + Math.PI / 16
    const [bx, by] = pt(100, a), [tx, ty] = pt(150, a)
    const [c1x, c1y] = pt(124, a - .17), [c2x, c2y] = pt(124, a + .17)
    out.push(`M${f([bx, by])} Q${f([c1x, c1y])} ${f([tx, ty])} Q${f([c2x, c2y])} ${f([bx, by])}`)
    if (i % 2 === 0) {
      const [s1x, s1y] = pt(156, a), [s2x, s2y] = pt(178, a + .22), [s3x, s3y] = pt(170, a + .36)
      out.push(`M${f([s1x, s1y])} Q${f([s2x, s2y])} ${f([s3x, s3y])}`)
      const [dx, dy] = pt(186, a)
      out.push(`M${(dx - 4).toFixed(1)} ${dy.toFixed(1)} a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0`)
    }
  }
  out.push(`M${cx - 192} ${cy} a192 192 0 1 0 384 0 a192 192 0 1 0 -384 0`)
  return out
}
const MEDALLION = medallionPaths()

function Medallion({ id, className = '' }) {
  return (
    <svg viewBox="0 0 400 400" className={`at-med ${className}`} aria-hidden="true">
      <defs>
        <mask id={`${id}-m`} maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="400">
          {MEDALLION.map((d, i) => <path key={i} d={d} className="at-med-draw" />)}
        </mask>
      </defs>
      {/* ignasi o'tgan joy — oltin "chok"lar */}
      <g mask={`url(#${id}-m)`}>
        {MEDALLION.map((d, i) => <path key={i} d={d} className="at-med-stitch" />)}
      </g>
      <g className="at-med-ghost">{MEDALLION.map((d, i) => <path key={i} d={d} />)}</g>
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* Koshin mozaikasi — sanani yig'adi                                    */
/* ------------------------------------------------------------------ */
const MOSAIC_COLS = 6, MOSAIC_ROWS = 8
const TILE_KINDS = ['a', 'b', 'c', 'd']
function mosaicTiles() {
  let a = 11
  const r = () => { a = (a * 16807) % 2147483647; return a / 2147483647 }
  return Array.from({ length: MOSAIC_COLS * MOSAIC_ROWS }, (_, i) => ({
    k: TILE_KINDS[(i + Math.floor(i / MOSAIC_COLS)) % 4],
    x: (r() - .5) * 520, y: (r() - .2) * 620, rot: (r() - .5) * 240, s: .4 + r() * .5,
  }))
}

function Tile({ k }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      {k === 'a' && <><rect width="40" height="40" fill={C.cobalt} /><path d="M20 3 L37 20 L20 37 L3 20Z" fill={C.turq} /><path d="M20 11 L29 20 L20 29 L11 20Z" fill={C.ivory} /><circle cx="20" cy="20" r="3" fill={C.gold} /></>}
      {k === 'b' && <><rect width="40" height="40" fill={C.ivory} /><circle cx="20" cy="20" r="14" fill="none" stroke={C.cobalt} strokeWidth="3" /><path d="M20 6 Q26 20 20 34 Q14 20 20 6Z M6 20 Q20 26 34 20 Q20 14 6 20Z" fill={C.turq} /><circle cx="20" cy="20" r="3" fill={C.pom} /></>}
      {k === 'c' && <><rect width="40" height="40" fill={C.turq} /><path d="M0 0 H14 L0 14Z M40 0 H26 L40 14Z M0 40 H14 L0 26Z M40 40 H26 L40 26Z" fill={C.cobalt} /><path d="M20 8 L23 17 L32 20 L23 23 L20 32 L17 23 L8 20 L17 17Z" fill={C.ivory} /></>}
      {k === 'd' && <><rect width="40" height="40" fill={C.indigo} /><path d="M20 4 L24 12 L33 9 L30 18 L38 22 L30 26 L33 35 L24 32 L20 40 L16 32 L7 35 L10 26 L2 22 L10 18 L7 9 L16 12 Z" transform="translate(0 -2)" fill="none" stroke={C.gold} strokeWidth="1.4" /><circle cx="20" cy="20" r="4" fill={C.pom} /></>}
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* Countdown — koshin plitkalaridagi raqamlar                          */
/* ------------------------------------------------------------------ */
function left(target) {
  const ms = Math.max(0, target - Date.now())
  return { done: ms === 0, d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60 }
}
function Countdown({ datetime }) {
  const [y, mo, d] = datetime.split('T')[0].split('-').map(Number)
  const [hh, mm] = (datetime.split('T')[1] || '00:00').split(':').map(Number)
  const target = Date.UTC(y, mo - 1, d, hh - 5, mm)
  const [t, setT] = useState(() => left(target))
  useEffect(() => { const id = setInterval(() => setT(left(target)), 1000); return () => clearInterval(id) }, [target])
  if (t.done) return <p className="at-clock-done">To'y bo'lib o'tdi. Tashrifingiz uchun rahmat!</p>
  const units = [[t.d, 'kun'], [t.h, 'soat'], [t.m, 'daqiqa'], [t.s, 'soniya']]
  return (
    <div className="at-clock" role="timer" aria-label={`${t.d} kun ${t.h} soat ${t.m} daqiqa qoldi`}>
      {units.map(([v, l]) => (
        <div className="at-clock-u" key={l}>
          <b>{String(v).padStart(2, '0')}</b>
          <span>{l}</span>
        </div>
      ))}
    </div>
  )
}

/* Doira (childirma) — musiqa tugmasi */
function DoiraToggle({ music }) {
  if (!music.has) return null
  return (
    <button type="button" className={`at-music ${music.playing ? 'on' : ''}`} onClick={music.toggle}
      aria-label={music.playing ? "Musiqani to'xtatish" : 'Musiqani yoqish'}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="46" className="at-music-rim" />
        <circle cx="50" cy="50" r="36" fill="url(#atGirih)" />
        <circle cx="50" cy="50" r="36" className="at-music-skin" />
        <g className="at-music-rings">
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2
            return <circle key={i} cx={50 + 41 * Math.cos(a)} cy={50 + 41 * Math.sin(a)} r="3.4" />
          })}
        </g>
        <path className="at-music-ico" d={music.playing ? 'M42 38v24M58 38v24' : 'M44 37 L63 50 L44 63Z'} />
      </svg>
    </button>
  )
}

const SYMBOLS = [
  { src: P.pom, t: 'Anor', s: "To'kinlik va baraka ramzi — har donasi bir tilak" },
  { src: P.suzani, t: 'Kashta', s: "Onalar duo bilan tikkan naqsh — avloddan avlodga" },
  { src: P.gold, t: 'Oltin ip', s: "Uzilmas sadoqat — ikki taqdirni bog'lagan ip" },
]

export default function Atlas({ inv, preview = false, embed = false }) {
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
  const initials = inv.names.map(n => (n || '').trim()[0] || '').join('')
  const namesKey = inv.names.join('|')
  const longest = Math.max(...inv.names.map(n => (n || '').length), 4)
  const features = inv.features || {}
  const tiles = useMemo(mosaicTiles, [])

  const vars = {
    '--at-ikat': IKAT,
    '--at-suzani': `url(${img(P.suzani2, 900)})`,
    '--at-len': longest,
  }

  /* ---------------- gate: parda yig'iladi ---------------- */
  const openGate = () => {
    if (busy.current) return
    busy.current = true
    music.play()
    const el = gate.current
    if (!el || reduceMotion()) { setOpen(true); setGateOn(false); return }
    const q = gsap.utils.selector(el)
    const tl = gsap.timeline({ defaults: { ease: 'power3.inOut' } })
    tl.to(q('.at-g-seal'), { scale: 1.15, duration: 0.35, ease: 'power2.out' }, 0)
      .to(q('.at-g-seal'), { scale: 0.4, autoAlpha: 0, rotation: 90, duration: 0.6, ease: 'power3.in' }, 0.35)
      .to(q('.at-g-copy, .at-g-hint'), { autoAlpha: 0, y: -14, duration: 0.5, stagger: 0.05 }, 0.1)
      .to(q('.at-cur.l'), { xPercent: -104, scaleX: 0.72, skewY: -2, duration: 1.7 }, 0.55)
      .to(q('.at-cur.r'), { xPercent: 104, scaleX: 0.72, skewY: 2, duration: 1.7 }, 0.55)
      .to(q('.at-g-rod'), { autoAlpha: 0, y: -20, duration: 0.6 }, 1.6)
      .call(() => setOpen(true), null, 1.3)
      .to(el, { autoAlpha: 0, duration: 0.5, onComplete: () => setGateOn(false) }, 2.05)
  }

  /* ---------------- hero intro ---------------- */
  useIso(() => {
    const el = root.current
    if (!open || !el || reduceMotion()) return
    const ctx = gsap.context(() => {
      const split = SplitText.create('.at-name', { type: 'chars', charsClass: 'at-ch fx-gold' })
      const tl = gsap.timeline({ delay: preview ? 0.15 : 0 })
      tl.from('.at-hero-bg', { scale: 1.12, duration: 2.6, ease: 'power2.out' }, 0)
        .from('.at-arch-glass', { opacity: 0, duration: 1.2, ease: 'power2.out' }, 0)
        .from('.at-arch-line', { drawSVG: 0, duration: 2, ease: 'power2.inOut', stagger: 0.15 }, 0.1)
        .fromTo('.at-arch-band', { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.8, ease: 'power3.inOut' }, 0.3)
        .from('.at-hero-in > .at-fade', { y: 18, autoAlpha: 0, duration: 1, stagger: 0.1, ease: 'power3.out' }, 0.7)
        .from(split.chars, { yPercent: 110, autoAlpha: 0, duration: 1.1, stagger: 0.04, ease: 'power4.out' }, 0.9)
        .from('.at-amp', { scale: 0.5, autoAlpha: 0, duration: 1.2, ease: 'power3.out' }, 1.2)
      return () => split.revert()
    }, el)
    return () => ctx.revert()
  }, [open, namesKey])

  /* ---------------- scroll choreography ---------------- */
  useIso(() => {
    const el = root.current
    if (!el || reduceMotion()) return
    const lite = isLite()
    const ctx = gsap.context(() => {
      // hero recedes
      gsap.to('.at-arch', { yPercent: -8, scale: 0.94, ease: 'none', scrollTrigger: { trigger: '.at-hero', start: 'top top', end: 'bottom top', scrub: true } })
      gsap.to('.at-hero-bg', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.at-hero', start: 'top top', end: 'bottom top', scrub: true } })

      // letter — arched photo reveal
      gsap.fromTo('.at-lt-photo', { clipPath: 'inset(30% 14% 0% 14% round 999px 999px 0 0)' }, {
        clipPath: 'inset(0% 0% 0% 0% round 999px 999px 0 0)', ease: 'none',
        scrollTrigger: { trigger: '.at-lt-photo', start: 'top 92%', end: 'center 55%', scrub: true },
      })
      gsap.fromTo('.at-lt-photo img', { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.at-lt-photo', start: 'top bottom', end: 'bottom top', scrub: true } })
      gsap.from('.at-lt-motif .at-med-draw', { drawSVG: 0, duration: 2.4, ease: 'power2.inOut', stagger: 0.02, scrollTrigger: { trigger: '.at-lt-motif', start: 'top 85%', once: true } })

      // KASHTA — pinned: medallion stitches itself, symbols appear one by one
      const sym = gsap.utils.toArray('.at-sym')
      const mm = gsap.matchMedia()
      const kashta = (mobile) => {
        const tl = gsap.timeline({
          defaults: { ease: 'power2.out' },
          scrollTrigger: { trigger: '.at-kashta', start: 'top top', end: () => `+=${innerHeight * (lite ? 1.8 : 2.6)}`, pin: '.at-ks-pin', scrub: 0.7, anticipatePin: 1, invalidateOnRefresh: true },
        })
        tl.fromTo('.at-ks-med .at-med-draw', { drawSVG: '0%' }, { drawSVG: '100%', duration: 3.3, stagger: 0.03, ease: 'none' }, 0)
          .fromTo('.at-ks-med', { rotation: -40, scale: 0.82 }, { rotation: 0, scale: 1, duration: 3.6, ease: 'none' }, 0)
        if (mobile) {
          // telefonda: kartalar markazda navbat bilan almashadi
          sym.forEach((s, i) => {
            tl.fromTo(s, { autoAlpha: 0, y: 80, rotation: i % 2 ? 5 : -5 }, { autoAlpha: 1, y: 0, rotation: i % 2 ? 2 : -2, duration: 0.55 }, 0.35 + i * 1)
            tl.to(s, { autoAlpha: 0, y: -70, rotation: i % 2 ? -4 : 4, duration: 0.45, ease: 'power2.in' }, 0.35 + i * 1 + 0.75)
          })
          tl.fromTo('.at-ks-end', { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 3.3)
            .to('.at-ks-med', { scale: 1.08, duration: 0.5 }, 3.3)
        } else {
          sym.forEach((s, i) => {
            tl.fromTo(s, { autoAlpha: 0, y: 90, rotation: [-6, 0, 6][i] }, { autoAlpha: 1, y: 0, rotation: [-3, 0, 3][i], duration: 0.8 }, 0.5 + i * 0.9)
          })
          tl.fromTo('.at-ks-end', { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 3.3)
        }
        tl.to({}, { duration: 0.4 })
      }
      mm.add('(max-width: 899px)', () => kashta(true))
      mm.add('(min-width: 900px)', () => kashta(false))

      // MOZAIKA — tiles fly in and settle into the date panel
      const tileEls = gsap.utils.toArray('.at-mz-t')
      if (lite) {
        gsap.from(tileEls, { autoAlpha: 0, duration: 0.6, stagger: { each: 0.01, from: 'random' }, scrollTrigger: { trigger: '.at-mz', start: 'top 80%', once: true } })
      } else {
        gsap.fromTo(tileEls,
          { x: (i) => tiles[i].x, y: (i) => tiles[i].y, rotation: (i) => tiles[i].rot, scale: (i) => tiles[i].s, autoAlpha: 0 },
          { x: 0, y: 0, rotation: 0, scale: 1, autoAlpha: 1, ease: 'power2.out', stagger: { each: 0.012, from: 'random' },
            scrollTrigger: { trigger: '.at-mz', start: 'top 95%', end: 'center 52%', scrub: 0.8 } })
      }
      gsap.from('.at-mz-face > *', { y: 30, autoAlpha: 0, scale: 0.94, stagger: 0.1, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.at-mz', start: 'center 62%', once: true } })

      // venue door
      gsap.fromTo('.at-vn-door img', { scale: 1.2, yPercent: -6 }, { scale: 1, yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.at-venue', start: 'top bottom', end: 'bottom top', scrub: true } })

      // reveals
      gsap.utils.toArray('.at-rv').forEach((n) => {
        gsap.from(n, { y: 44, autoAlpha: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: n, start: 'top 88%', once: true } })
      })
      gsap.utils.toArray('.at-orn').forEach((n) => {
        gsap.from(n.querySelectorAll('path'), { drawSVG: 0, duration: 1.6, ease: 'power2.inOut', scrollTrigger: { trigger: n, start: 'top 90%', once: true } })
      })

      // ending
      gsap.fromTo('.at-end-bg img', { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.at-end', start: 'top bottom', end: 'bottom bottom', scrub: true } })
      gsap.from('.at-end-in > *', { y: 46, autoAlpha: 0, stagger: 0.14, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: '.at-end', start: 'top 45%', once: true } })
    }, el)
    return () => ctx.revert()
  }, [])

  useEffect(() => { if (open) requestAnimationFrame(() => ScrollTrigger.refresh()) }, [open])

  const Ornament = ({ className = '' }) => (
    <svg viewBox="0 0 220 24" className={`at-orn ${className}`} aria-hidden="true">
      <path d="M2 12 H86 M134 12 H218" />
      <path d="M110 2 L120 12 L110 22 L100 12Z" />
      <path d="M92 12 a6 6 0 1 0 12 0 M116 12 a6 6 0 1 0 12 0" />
    </svg>
  )

  return (
    <div ref={root} className={`invite t-atlas ${open ? 'is-open' : ''}`} style={vars}>
      <TileDefs />

      {/* ============ GATE — atlas parda ============ */}
      {gateOn && (
        <div ref={gate} className="at-g" onClick={openGate} role="dialog" aria-label="Taklifnoma pardasi">
          <span className="at-g-rod" aria-hidden="true" />
          <div className="at-cur l" aria-hidden="true"><span className="at-cur-fold" /><span className="at-cur-sheen" /></div>
          <div className="at-cur r" aria-hidden="true"><span className="at-cur-fold" /><span className="at-cur-sheen" /></div>
          <div className="at-g-copy top">
            <span className="at-cap">{inv.eventLabel}ga taklifnoma</span>
          </div>
          <button type="button" className="at-g-seal" data-open onClick={(e) => { e.stopPropagation(); openGate() }} aria-label="Taklifnomani ochish">
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <circle cx="60" cy="60" r="57" fill={C.indigo} stroke="url(#atGoldG)" strokeWidth="2" />
              <circle cx="60" cy="60" r="50" fill="none" stroke="url(#atGoldG)" strokeWidth=".8" strokeDasharray="2 3" />
              {Array.from({ length: 12 }, (_, i) => (
                <path key={i} d="M60 9 Q66 20 60 28 Q54 20 60 9Z" fill="url(#atGoldG)" transform={`rotate(${i * 30} 60 60)`} />
              ))}
              <circle cx="60" cy="60" r="27" fill={C.pom} stroke="url(#atGoldG)" strokeWidth="1.4" />
            </svg>
            <span className="at-g-ini">{initials.split('').join('·')}</span>
          </button>
          <div className="at-g-copy bottom">
            <span className="at-g-box">
              <span className="at-g-greet">{inv.greeting}</span>
              <span className="at-g-names">{inv.names.join(' & ')}</span>
            </span>
          </div>
          <p className="at-g-hint">Pardani ochish uchun bosing</p>
        </div>
      )}

      {/* ============ HERO — koshin peshtoq ============ */}
      <section className="at-hero" aria-label="Taklifnoma">
        <div className="at-hero-bg" aria-hidden="true"><Photo src={P.registan} w={1800} eager alt="" /></div>
        <div className="at-hero-veil" aria-hidden="true" />
        <div className="at-arch">
          <svg viewBox="0 0 400 640" className="at-arch-svg" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
            <path d={ARCH_IN + ' Z'} className="at-arch-glass" />
            <path d={ARCH_BAND} className="at-arch-band" fill="url(#atGirih)" fillRule="evenodd" />
            <path d={ARCH_OUT} className="at-arch-line" />
            <path d={ARCH_IN} className="at-arch-line" />
            <path d="M44 640 V272 C44 166 140 100 200 58 C260 100 356 166 356 272 V640" className="at-arch-line thin" />
          </svg>
          <div className="at-hero-in">
            <span className="at-cap at-fade">{inv.eventLabel}</span>
            <p className="at-hosts at-fade">{inv.hosts}</p>
            <p className="at-it at-fade">{b ? 'farzandlari' : 'aziz farzandi'}</p>
            <h1 className="at-names" key={namesKey}>
              <GoldText className="at-name">{a}</GoldText>
              {b && <span className="at-amp">&amp;</span>}
              {b && <GoldText className="at-name">{b}</GoldText>}
            </h1>
            <Ornament className="at-fade" />
            <p className="at-hero-date at-fade">{f.day} · {f.month} · {f.year}</p>
            <p className="at-hero-sub at-fade">{f.weekday}, soat {f.time} · {inv.venue.name}</p>
          </div>
        </div>
        <span className="at-drape l" aria-hidden="true"><span className="at-cur-fold" /></span>
        <span className="at-drape r" aria-hidden="true"><span className="at-cur-fold" /></span>
      </section>

      {/* ============ LETTER ============ */}
      <section className="at-sec at-letter">
        <div className="at-lt-text">
          <div className="at-lt-motif"><Medallion id="atLt" /></div>
          <span className="at-cap at-rv">Taklifnoma</span>
          <p className="at-lt-greet at-rv">{inv.greeting},</p>
          <ScrubText text={inv.message} className="at-lt-msg" />
          <div className="at-lt-sign at-rv">
            <Ornament />
            <small>Hurmat bilan,</small>
            <b>{inv.hosts}</b>
          </div>
        </div>
        <figure className="at-lt-fig">
          <div className="at-lt-photo"><Photo src={P.hands} w={1100} alt="Kelin va kuyovning qo'llari" /></div>
          <figcaption className="at-rv">Ikki qalb — bir oila</figcaption>
        </figure>
      </section>

      {/* ============ KASHTA — pinned medallion ============ */}
      <section className="at-kashta" aria-label="Kashta">
        <div className="at-ks-pin">
          <div className="at-ks-bg" aria-hidden="true"><Photo src={P.ceiling} w={1600} alt="" /></div>
          <header className="at-ks-head">
            <span className="at-cap">Ipak yo'li</span>
            <h2 className="at-h2">Har bir ipda — <em>bir duo</em></h2>
          </header>
          <div className="at-ks-stage">
            <Medallion id="atKs" className="at-ks-med" />
            <div className="at-ks-syms">
              {SYMBOLS.map((s, i) => (
                <figure key={s.t} className={`at-sym s${i}`}>
                  <div className="at-sym-ph"><Photo src={s.src} w={700} alt={s.t} /></div>
                  <figcaption><b>{s.t}</b><span>{s.s}</span></figcaption>
                </figure>
              ))}
            </div>
          </div>
          <p className="at-ks-end">Ikki taqdir bir naqshga aylanadi</p>
        </div>
      </section>

      {/* ============ MOZAIKA — sana ============ */}
      <section className="at-sec at-date">
        <span className="at-cap at-rv">Saqlab qo'ying</span>
        <h2 className="at-h2 at-rv">Baxtli <em>kun</em></h2>
        <div className="at-mz" aria-label={`${f.weekday}, ${f.day}-${f.month} ${f.year}, soat ${f.time}`}>
          <div className="at-mz-grid" aria-hidden="true">
            {tiles.map((t, i) => <span key={i} className="at-mz-t"><Tile k={t.k} /></span>)}
          </div>
          <div className="at-mz-face" aria-hidden="true">
            <span className="at-mz-wd">{f.weekday}</span>
            <GoldText className="at-mz-day">{f.day}</GoldText>
            <span className="at-mz-my">{f.month} · {f.year}</span>
            <span className="at-mz-time">soat {f.time}</span>
          </div>
        </div>
        {features.countdown !== false && (
          <div className="at-count at-rv">
            <span className="at-cap">To'yimizgacha qoldi</span>
            <Countdown datetime={inv.datetime} />
          </div>
        )}
        <div className="at-rv"><CalendarButton inv={inv} className="at-cal" /></div>
      </section>

      {/* ============ VENUE ============ */}
      <section className="at-sec at-venue">
        <div className="at-vn-head at-rv">
          <span className="at-cap">Manzil</span>
          <h2 className="at-h2">{inv.venue.name}</h2>
          {inv.venue.address && <p>{inv.venue.address}</p>}
        </div>
        <div className="at-vn-grid">
          <div className="at-vn-door at-rv"><Photo src={P.door} w={1000} alt="O'ymakor eshik va koshinlar" /></div>
          <div className="at-vn-map at-rv"><MapCard inv={inv} className="at-map" /></div>
        </div>
      </section>

      {/* ============ RSVP ============ */}
      {features.rsvp !== false && (
        <section className="at-sec at-rsvp" id="at-reply">
          <div className="at-rsvp-card at-rv">
            <div className="at-rsvp-ph" aria-hidden="true"><Photo src={P.rings} w={900} alt="" /></div>
            <div className="at-rsvp-in">
              <span className="at-cap">Javobingiz</span>
              <h2 className="at-h2">Kelasizmi?</h2>
              <p className="at-rsvp-sub">Tashrifingizni oldindan bildirsangiz, sizga munosib joy hozirlaymiz</p>
              <Rsvp inv={inv} confettiColors={[C.gold, C.goldL, C.pom, C.turq, C.ivory]} className="at-rsvp-form" />
            </div>
          </div>
        </section>
      )}

      {/* ============ WISHES ============ */}
      {features.wishes !== false && (
        <section className="at-sec at-wish">
          <div className="at-wish-head at-rv">
            <span className="at-cap">Tilaklar</span>
            <h2 className="at-h2">Yosh oilaga <em>duo</em></h2>
            <p>Ezgu so'zlaringiz — ular uchun eng qimmatli sovg'a</p>
          </div>
          <div className="at-wish-box at-rv">
            <WishStack inv={inv} initial={inv.demo ? SAMPLE_WISHES : []} className="at-wishes" />
          </div>
        </section>
      )}

      {/* ============ ENDING ============ */}
      <section className="at-end">
        <div className="at-end-bg" aria-hidden="true"><Photo src={P.night} w={2000} alt="" /></div>
        <div className="at-end-in">
          <span className="at-cap light">Sizni intizorlik bilan kutamiz</span>
          <GoldText as="p" className="at-end-names">{a}{b && <><span className="at-end-amp">&amp;</span>{b}</>}</GoldText>
          <Ornament />
          <p className="at-end-date">{f.day}-{f.month}, {f.year} · {inv.venue.name}</p>
        </div>
      </section>

      <InviteCredit inv={inv} className="at-credit" />
      <DoiraToggle music={music} />
      <Grain opacity={0.05} />
    </div>
  )
}
