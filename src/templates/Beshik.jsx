import { useEffect, useMemo, useRef, useState } from 'react'
import './beshik.css'
import { formatDate, toInstant } from '../lib/date.js'
import { SAMPLE_WISHES } from '../data/invitations.js'
import {
  CalendarButton, Grain, InviteCredit, MapCard, Photo, Rsvp, ScrubText, WishStack,
  gfonts, gsap, SplitText, reduceMotion, useFonts, useGateState, useIso, useMusic, useParallax, useSmoothScroll,
} from '../components/fx.jsx'

/*
  BESHIK — Beshik to'y. "Orzular bolaxonasi".
  Darvoza: bulutlar orasida kigizdan tikilgan beshik osmasi; bosganda alla chalinadi, osma aylanadi, bulutlar ochiladi.
  Imzo: osma haqiqiy mayatnik fizikasi bilan tebranadi — skroll tezligi, bosish/surish va telefon og'ishiga javob beradi.
*/

const FONTS = gfonts(
  'Fraunces:ital,opsz,wght,SOFT,WONK@0,9..144,300..700,0..100,0..1;1,9..144,300..700,0..100,0..1',
  'Nunito:wght@400;500;600;700;800',
)

/* ------------------------------------------------------------------ */
/* felt pieces — SVG with felt texture (turbulence + lighting) + stitch */
/* ------------------------------------------------------------------ */
const feltFilter = (seed) => `
<filter id="f" x="-20%" y="-20%" width="140%" height="145%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="${seed}" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" result="d"/>
  <feTurbulence type="fractalNoise" baseFrequency=".95" numOctaves="4" seed="${seed + 5}" result="n2"/>
  <feDiffuseLighting in="n2" surfaceScale="1.7" diffuseConstant="1" lighting-color="#fff" result="l"><feDistantLight azimuth="45" elevation="58"/></feDiffuseLighting>
  <feComponentTransfer in="l" result="l2"><feFuncR type="linear" slope=".34" intercept=".72"/><feFuncG type="linear" slope=".34" intercept=".72"/><feFuncB type="linear" slope=".34" intercept=".72"/></feComponentTransfer>
  <feBlend in="d" in2="l2" mode="multiply" result="m"/>
  <feComposite in="m" in2="d" operator="in" result="tex"/>
  <feGaussianBlur in="d" stdDeviation="3.4" result="b"/>
  <feSpecularLighting in="b" surfaceScale="5" specularConstant=".62" specularExponent="11" lighting-color="#fffaf0" result="s"><feDistantLight azimuth="225" elevation="42"/></feSpecularLighting>
  <feComposite in="s" in2="d" operator="in" result="s2"/>
  <feComposite in="tex" in2="s2" operator="arithmetic" k1="0" k2="1" k3=".42" k4="0" result="lit"/>
  <feDropShadow in="lit" dx="0" dy="3" stdDeviation="2.6" flood-color="#2c2a3a" flood-opacity=".22"/>
</filter>`
const stitch = (d, extra = '') => `<path d="${d}" ${extra} fill="none" stroke="#2c2a3a" stroke-opacity=".16" stroke-width="1.8" stroke-dasharray="3.4 3.2" stroke-linecap="round" transform="translate(0 .7)"/><path d="${d}" ${extra} fill="none" stroke="#fffdf6" stroke-width="1.5" stroke-dasharray="3.4 3.2" stroke-linecap="round"/>`
const starPts = (cx, cy, R, r) => Array.from({ length: 10 }, (_, i) => {
  const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r : R
  return `${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`
}).join(' ')
const svgURI = (w, h, body) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)}`

function feltStar(size, fill, seed) {
  const c = size / 2, R = size * .36, r = R * .47
  const pts = starPts(c, c + 2, R, r), pts2 = starPts(c, c + 2, R * .72, r * .74)
  return svgURI(size, size, `<defs>${feltFilter(seed)}</defs>
    <g filter="url(#f)"><polygon points="${pts}" fill="${fill}" stroke="${fill}" stroke-width="${size * .09}" stroke-linejoin="round"/></g>
    ${stitch(`M${pts2.split(' ').join(' L')} Z`, 'stroke-linejoin="round"')}`)
}
const PIECES = [
  {
    k: 'moon', w: 112, h: 112, hx: 71, hy: 17, L: 116,
    src: () => svgURI(112, 112, `<defs>${feltFilter(3)}
      <mask id="cut"><rect width="112" height="112" fill="#fff"/><circle cx="78" cy="50" r="36" fill="#000"/></mask>
      <mask id="cut2"><rect width="112" height="112" fill="#fff"/><circle cx="78" cy="50" r="41" fill="#000"/></mask>
      <clipPath id="in"><circle cx="56" cy="56" r="39"/></clipPath></defs>
      <g filter="url(#f)"><g mask="url(#cut)"><circle cx="56" cy="56" r="44" fill="#f3dfa6"/></g><ellipse cx="33" cy="70" rx="6" ry="4.4" fill="#efb2b5"/></g>
      <g mask="url(#cut2)">${stitch('M17 56 a39 39 0 1 0 78 0 a39 39 0 1 0 -78 0')}</g>
      <g clip-path="url(#in)">${stitch('M37 50 a41 41 0 1 0 82 0 a41 41 0 1 0 -82 0')}</g>
      <path d="M25 57 q6 5.5 12 0" fill="none" stroke="#6b5636" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M26 57.5 l-1.5 2.4 M31 59.7 l0 2.6 M36 57.5 l1.5 2.4" stroke="#6b5636" stroke-width="1.1" stroke-linecap="round"/>`),
  },
  { k: 'starL', w: 84, h: 84, hx: 42, hy: 13, L: 172, src: () => feltStar(84, '#bcaae3', 7) },
  {
    k: 'cloud', w: 116, h: 84, hx: 64, hy: 21, L: 138,
    src: () => {
      const d = 'M22 72 C7 72 4 52 20 49 C18 31 40 25 50 35 C56 16 86 16 91 37 C105 35 113 54 101 64 C105 70 100 74 92 74 Z'
      return svgURI(116, 84, `<defs>${feltFilter(11)}</defs>
        <g filter="url(#f)"><path d="${d}" fill="#e4eef9"/></g>
        <g transform="translate(58 50) scale(.82) translate(-58 -50)">${stitch(d)}</g>
        <path d="M44 56 q4 3.5 8 0 M64 56 q4 3.5 8 0" fill="none" stroke="#6d7c99" stroke-width="1.6" stroke-linecap="round"/>`)
    },
  },
  { k: 'starB', w: 66, h: 66, hx: 33, hy: 10, L: 196, src: () => feltStar(66, '#f2c4c9', 19) },
  {
    k: 'heart', w: 64, h: 60, hx: 32, hy: 20, L: 152,
    src: () => {
      const d = 'M32 52 C12 38 6 24 16 16 C24 10 32 16 32 22 C32 16 40 10 48 16 C58 24 52 38 32 52 Z'
      return svgURI(64, 60, `<defs>${feltFilter(23)}</defs><g filter="url(#f)"><path d="${d}" fill="#c9b8ea"/></g>
        <g transform="translate(32 32) scale(.74) translate(-32 -32)">${stitch(d)}</g>`)
    },
  },
]

/** Kigiz SVG filtrlari og'ir: har bir bo'lakni bir marta bitmapga aylantiramiz (keyin faqat transform). */
const RASTER = new Map()
function rasterize(src, w, h, k = 2.5) {
  if (RASTER.has(src)) return RASTER.get(src)
  const p = new Promise((resolve) => {
    const im = new Image()
    im.onload = () => {
      try {
        const c = document.createElement('canvas')
        c.width = Math.round(w * k); c.height = Math.round(h * k)
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height)
        c.toBlob(b => resolve(b ? URL.createObjectURL(b) : src), 'image/png')
      } catch { resolve(src) }
    }
    im.onerror = () => resolve(src)
    im.src = src
  })
  RASTER.set(src, p)
  return p
}
function useFelt() {
  const svgs = useMemo(() => PIECES.map(p => p.src()), [])
  const [out, setOut] = useState(svgs)
  useEffect(() => {
    let alive = true
    Promise.all(svgs.map((s, i) => rasterize(s, PIECES[i].w, PIECES[i].h))).then(r => { if (alive) setOut(r) })
    return () => { alive = false }
  }, [svgs])
  return out
}

/* ------------------------------------------------------------------ */
/* the mobile (beshik osmasi) with pendulum physics                    */
/* ------------------------------------------------------------------ */
const SW = 400, SH = 470, HOOK = { x: 200, y: 0 }, ARM = 110, RX = 122, RY = 24

function Mobile({ api, className = '', label = 'Beshik osmasi' }) {
  const wrap = useRef(null), inner = useRef(null)
  const srcs = useFelt()
  useEffect(() => {
    const el = wrap.current, st0 = inner.current
    const imgs = [...st0.querySelectorAll('.bk-pc')]
    const threads = [...st0.querySelectorAll('.bk-th')]
    const beads = [...st0.querySelectorAll('.bk-bead')]
    const hooks = [...st0.querySelectorAll('.bk-hk')]
    const rig = st0.querySelectorAll('.bk-rig')
    const wraps = st0.querySelectorAll('.bk-wrap')
    const N = PIECES.length
    const st = { th: Math.random() * 6, thv: .18, a: .05, av: 0, b: PIECES.map((_, i) => (i % 2 ? .12 : -.1)), bv: PIECES.map(() => 0), t: 0 }
    let tilt = 0, active = false, raf = 0, last = 0, lastY = scrollY, vPrev = 0, aacc = 0

    const resize = () => { const k = el.clientWidth / SW; st0.style.transform = `scale(${k})` }
    resize()
    const ro = new ResizeObserver(resize); ro.observe(el)

    if (api) api.current = {
      spin: (v = 8) => { st.thv += v; st.av += .35; st.bv = st.bv.map((b, i) => b + (i % 2 ? 2.2 : -2.2)) },
      nudge: (v = 1) => { st.av += .25 * v; st.bv = st.bv.map((b, i) => b + (i % 2 ? 1 : -1) * v) },
    }

    const render = () => {
      const a = st.a, ca = Math.cos(a), sa = Math.sin(a)
      const hcx = HOOK.x + ARM * sa, hcy = HOOK.y + ARM * ca
      const deg = a * 180 / Math.PI
      rig.forEach(g => g.setAttribute('transform', `rotate(${deg.toFixed(2)} ${HOOK.x} ${HOOK.y})`))
      wraps.forEach((w, i) => w.style.strokeDashoffset = String(((i ? -1 : 1) * st.th * 40) % 1000))
      hooks.forEach((h, k) => {
        const ang = st.th + Math.PI / 4 + k * Math.PI / 2
        const x = HOOK.x + RX * Math.cos(ang), y = HOOK.y + ARM + RY * Math.sin(ang)
        h.setAttribute('x2', x.toFixed(1)); h.setAttribute('y2', y.toFixed(1))
      })
      for (let i = 0; i < N; i++) {
        const p = PIECES[i]
        const ang = st.th + i * 2 * Math.PI / N
        const ex = RX * Math.cos(ang), ey = RY * Math.sin(ang), depth = Math.sin(ang)
        const ax = hcx + ex * ca - ey * sa, ay = hcy + ex * sa + ey * ca
        const s = .8 + .2 * (depth + 1) / 2
        const L = p.L * (.9 + .1 * s)
        const px = ax + L * Math.sin(st.b[i]), py = ay + L * Math.cos(st.b[i])
        const twist = .8 + .2 * Math.cos(st.t * .8 + i * 1.7 + st.th * 1.3)
        const im = imgs[i]
        im.style.transform = `translate(${(px - p.hx).toFixed(1)}px, ${(py - p.hy).toFixed(1)}px) rotate(${(-st.b[i] * 57.3).toFixed(2)}deg) scale(${(s * twist).toFixed(3)}, ${s.toFixed(3)})`
        im.style.zIndex = String(Math.round((depth + 1) * 10) + 1)
        const th = threads[i]
        th.setAttribute('x1', ax.toFixed(1)); th.setAttribute('y1', ay.toFixed(1)); th.setAttribute('x2', px.toFixed(1)); th.setAttribute('y2', py.toFixed(1))
        beads[i].setAttribute('cx', (ax + (px - ax) * .42).toFixed(1)); beads[i].setAttribute('cy', (ay + (py - ay) * .42).toFixed(1))
      }
    }

    const step = (dt) => {
      st.t += dt
      // hoop swing (pendulum about the hook), equilibrium shifted by device tilt
      const prevAv = st.av
      st.av += (-6.2 * Math.sin(st.a - tilt * .55) - .5 * st.av) * dt
      st.a += st.av * dt
      aacc = (st.av - prevAv) / dt
      const hx = aacc * ARM // horizontal acceleration of the hoop (px/s²)
      // spin decays toward a slow idle drift
      st.thv += (.16 - st.thv) * .45 * dt
      st.th += st.thv * dt
      for (let i = 0; i < N; i++) {
        const L = PIECES[i].L, g = 2300
        const acc = -(g / L) * Math.sin(st.b[i] - tilt) - .75 * st.bv[i] - (hx / L) * Math.cos(st.b[i])
        st.bv[i] += acc * dt; st.b[i] += st.bv[i] * dt
        st.b[i] = Math.max(-1.2, Math.min(1.2, st.b[i]))
      }
    }

    const loop = (now) => {
      raf = 0
      if (!active) return
      const dt = Math.min(1 / 30, (now - (last || now)) / 1000 || 1 / 60); last = now
      // scroll velocity → kicks
      const y = scrollY, v = (y - lastY) / Math.max(dt, 1 / 120); lastY = y
      const dv = Math.max(-2600, Math.min(2600, v - vPrev)); vPrev = v
      if (Math.abs(dv) > 30) {
        st.av += dv * .00022
        st.thv += Math.abs(dv) * .00006 * Math.sign(v || 1)
        for (let i = 0; i < N; i++) st.bv[i] += dv * .00042 * (i % 2 ? 1 : -1)
      }
      step(dt / 2); step(dt / 2)
      render()
      raf = requestAnimationFrame(loop)
    }
    render()
    const still = reduceMotion()
    const io = new IntersectionObserver(([e]) => {
      active = e.isIntersecting && !still
      if (active && !raf) { last = 0; lastY = scrollY; vPrev = 0; raf = requestAnimationFrame(loop) }
    })
    io.observe(el)

    // drag / tap
    let px0 = null, moved = 0, lx = 0
    const down = (e) => { px0 = e.clientX; lx = e.clientX; moved = 0 }
    const move = (e) => {
      if (px0 == null) return
      const dx = e.clientX - lx; lx = e.clientX; moved += Math.abs(dx)
      st.av += dx * .006; st.thv += dx * .03
    }
    const up = (e) => {
      if (px0 == null) return
      px0 = null
      if (moved < 6) {
        const i = Number(e.target?.dataset?.i)
        if (!Number.isNaN(i) && e.target.dataset.i != null) { st.bv[i] += (Math.random() > .5 ? 1 : -1) * 4.2; st.thv += .9 }
        else { st.av += .5 * (Math.random() > .5 ? 1 : -1); st.thv += .6 }
        if (still) render()
      }
    }
    el.addEventListener('pointerdown', down)
    addEventListener('pointermove', move, { passive: true })
    addEventListener('pointerup', up)
    // device tilt (only where no permission prompt is needed)
    const ori = (e) => { if (e.gamma != null) tilt = Math.max(-.5, Math.min(.5, e.gamma * Math.PI / 180 * .6)) }
    const DOE = window.DeviceOrientationEvent
    const useTiltEv = DOE && typeof DOE.requestPermission !== 'function'
    if (useTiltEv) addEventListener('deviceorientation', ori)

    return () => {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect()
      el.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up)
      if (useTiltEv) removeEventListener('deviceorientation', ori)
    }
  }, [api])

  const ellipseHalf = (front) => front
    ? `M${HOOK.x + RX} ${ARM} A${RX} ${RY} 0 0 1 ${HOOK.x - RX} ${ARM}`
    : `M${HOOK.x - RX} ${ARM} A${RX} ${RY} 0 0 1 ${HOOK.x + RX} ${ARM}`
  const hoop = (front) => (
    <g className="bk-rig">
      <path d={ellipseHalf(front)} className="bk-hoop" />
      <path d={ellipseHalf(front)} className="bk-hoop-hi" />
      <path d={ellipseHalf(front)} className="bk-wrap" />
    </g>
  )
  return (
    <div ref={wrap} className={`bk-mob ${className}`} role="img" aria-label={label}>
      <div ref={inner} className="bk-mob-in" style={{ width: SW, height: SH }}>
        <svg className="bk-mob-back" width={SW} height={SH} viewBox={`0 0 ${SW} ${SH}`} aria-hidden="true">
          <defs>
            <linearGradient id="bkWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e3c39c" /><stop offset="1" stopColor="#b88c62" /></linearGradient>
          </defs>
          <line x1={HOOK.x} y1={-600} x2={HOOK.x} y2={HOOK.y} className="bk-string" />
          <g className="bk-rig">
            {[0, 1, 2, 3].map(k => <line key={k} className="bk-hk" x1={HOOK.x} y1={HOOK.y + 6} x2={HOOK.x} y2={ARM} />)}
            <circle cx={HOOK.x} cy={HOOK.y + 3} r="6" className="bk-ring" />
          </g>
          {hoop(false)}
          {PIECES.map((p, i) => <line key={p.k} className="bk-th" />)}
          {PIECES.map((p, i) => <circle key={p.k} className={`bk-bead b${i}`} r="3.6" />)}
        </svg>
        {PIECES.map((p, i) => (
          <img key={p.k} src={srcs[i]} data-i={i} className="bk-pc" alt="" draggable={false}
            style={{ width: p.w, height: p.h, transformOrigin: `${p.hx}px ${p.hy}px` }} />
        ))}
        <svg className="bk-mob-front" width={SW} height={SH} viewBox={`0 0 ${SW} ${SH}`} aria-hidden="true">{hoop(true)}</svg>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
function useRemain(target) {
  const calc = () => {
    const ms = Math.max(0, target - Date.now())
    return { done: ms === 0, d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60 }
  }
  const [t, setT] = useState(calc)
  useEffect(() => { const id = setInterval(() => setT(calc()), 1000); return () => clearInterval(id) }, [target]) // eslint-disable-line
  return t
}

const Sparkle = ({ style }) => (
  <svg className="bk-tw" style={style} viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0 C10.8 7 13 9.2 20 10 C13 10.8 10.8 13 10 20 C9.2 13 7 10.8 0 10 C7 9.2 9.2 7 10 0Z" /></svg>
)
const TWINKLES = [[8, 14, 14, 0], [86, 9, 10, 1.2], [70, 30, 16, .6], [16, 62, 9, 2], [92, 70, 12, .3], [44, 88, 10, 1.6], [30, 36, 7, 2.4], [60, 58, 8, .9]]

function BkMusic({ music }) {
  if (!music.has) return null
  return (
    <button type="button" className={`bk-music ${music.playing ? 'on' : ''}`} onClick={music.toggle}
      aria-label={music.playing ? "Allani to'xtatish" : 'Allani yoqish'}>
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="21" className="ring" />
        <path className="note" d="M21 31.5 V15.5 L31 13 V28.5" />
        <ellipse className="nh" cx="18.4" cy="31.6" rx="3.4" ry="2.6" transform="rotate(-18 18.4 31.6)" />
        <ellipse className="nh" cx="28.4" cy="28.6" rx="3.4" ry="2.6" transform="rotate(-18 28.4 28.6)" />
      </svg>
    </button>
  )
}

/* Alla — musiqiy quti: kurakni aylantirsangiz qatorlar navbat bilan yonadi */
const ALLA = (name) => [
  `Alla, ${name}jon, alla — oy ham uxlar, alla.`,
  'Yulduzlar chiroq yoqdi, ko‘zing yumgin, alla.',
  'Beshigingda tinch yot, buving duo qildi.',
  'Katta bo‘lgin, jonim, baxting kulsin, alla.',
]
function AllaBox({ name, music }) {
  const [on, setOn] = useState(false)
  const [line, setLine] = useState(-1)
  const lines = ALLA(name)
  const playing = on || music.playing
  useEffect(() => {
    if (!playing) return
    setLine(l => (l < 0 ? 0 : l))
    const id = setInterval(() => setLine(l => (l + 1) % lines.length), 2600)
    return () => clearInterval(id)
  }, [playing, lines.length])
  const toggle = () => {
    const next = !playing
    setOn(next)
    if (music.has && next !== music.playing) music.toggle()
  }
  return (
    <div className={`bk-alla ${playing ? 'on' : ''}`}>
      <button type="button" className="bk-box" onClick={toggle} aria-pressed={playing} aria-label={playing ? "Allani to'xtatish" : 'Allani boshlash'}>
        <svg viewBox="0 0 240 130" aria-hidden="true">
          <defs>
            <linearGradient id="bkBrass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6e2b0" /><stop offset=".45" stopColor="#d7b46a" /><stop offset="1" stopColor="#a8823c" /></linearGradient>
            <clipPath id="bkCyl"><rect x="44" y="66" width="128" height="32" rx="16" /></clipPath>
          </defs>
          <path d="M14 56 L40 8 Q42 4 47 4 L193 4 Q198 4 200 8 L226 56 Z" className="bk-box-lid" />
          <path d="M120 16 l3.4 7 7.6 1.1 -5.5 5.3 1.3 7.6 -6.8 -3.6 -6.8 3.6 1.3 -7.6 -5.5 -5.3 7.6 -1.1Z" className="bk-box-star" />
          <rect x="12" y="52" width="216" height="66" rx="14" className="bk-box-base" />
          <rect x="44" y="66" width="128" height="32" rx="16" fill="url(#bkBrass)" />
          <g clipPath="url(#bkCyl)"><g className="bk-pins">
            {Array.from({ length: 22 }, (_, i) => <circle key={i} cx={30 + i * 12} cy={70 + ((i * 7) % 24)} r="1.9" />)}
          </g></g>
          {Array.from({ length: 12 }, (_, i) => <rect key={i} x={52 + i * 9.6} y={40} width="5" height={24 + (i % 3) * 2} rx="2" className="bk-tooth" style={{ '--d': `${(i * 0.13) % 1}s` }} />)}
          <rect x="46" y="34" width="124" height="9" rx="3" className="bk-comb" />
          <g className="bk-crank"><line x1="0" y1="0" x2="0" y2="-24" /><circle cx="0" cy="-26" r="6" /></g>
        </svg>
        <span className="bk-box-hint">{playing ? 'Alla chalinmoqda…' : 'Kurakni aylantiring'}</span>
      </button>
      <ol className="bk-alla-lines" aria-live="polite">
        {lines.map((t, i) => <li key={i} className={i === line ? 'on' : i < line ? 'past' : ''}>{t}</li>)}
      </ol>
    </div>
  )
}

export default function Beshik({ inv, preview = false, embed = false }) {
  useFonts(FONTS)
  const root = useRef(null), gate = useRef(null), opening = useRef(false)
  const gateMob = useRef(null), heroMob = useRef(null)
  const [open, setOpen] = useGateState(preview)
  const music = useMusic(inv.music, embed)
  useSmoothScroll(open && !embed)
  useParallax(root)

  const date = formatDate(inv.datetime)
  const name = inv.names[0]
  const g = inv.gallery || []
  const sky = g[3]
  const left = useRemain(toInstant(inv.datetime).getTime())

  /* ---------- gate: lullaby, mobile spins, clouds part ---------- */
  const enter = () => {
    if (opening.current) return
    opening.current = true
    music.play()
    const el = gate.current
    if (!el || reduceMotion()) { gsap.to(el, { opacity: 0, duration: .5, onComplete: () => setOpen(true) }); return }
    gateMob.current?.spin(9)
    const q = (s) => el.querySelectorAll(s)
    gsap.timeline({ onComplete: () => setOpen(true) })
      .to(q('.bk-g-btn'), { scale: .94, opacity: 0, duration: .4, ease: 'power2.in' }, 0)
      .to(q('.bk-g-text > *:not(.bk-g-btn)'), { y: -24, opacity: 0, duration: .7, stagger: .05, ease: 'power2.in' }, .15)
      .to(q('.bk-g-cl.l'), { xPercent: -70, scale: 1.25, opacity: 0, duration: 1.9, ease: 'power2.inOut' }, .45)
      .to(q('.bk-g-cl.r'), { xPercent: 70, scale: 1.25, opacity: 0, duration: 1.9, ease: 'power2.inOut' }, .45)
      .to(q('.bk-g-veil'), { opacity: 0, duration: 1.3, ease: 'power2.inOut' }, .45)
      .to(q('.bk-g-sky.l'), { xPercent: -55, opacity: 0, duration: 1.7, ease: 'power3.inOut' }, .5)
      .to(q('.bk-g-sky.r'), { xPercent: 55, opacity: 0, duration: 1.7, ease: 'power3.inOut' }, .5)
      .fromTo(q('.bk-g-baby .fx-photo'), { scale: 1.2 }, { scale: 1, duration: 2.2, ease: 'power2.out' }, .5)
      .to(q('.bk-g-mob'), { yPercent: -18, opacity: 0, duration: 1.2, ease: 'power2.in' }, 1.5)
      .to(el, { opacity: 0, duration: .7, ease: 'power1.inOut' }, 2.25)
  }

  /* ---------- hero intro ---------- */
  useIso(() => {
    if (!open) return
    const el = root.current
    let split
    const ctx = gsap.context(() => {})
    document.fonts.ready.then(() => {
      if (!root.current) return
      ctx.add(() => {
        split = SplitText.create(el.querySelector('.bk-name'), { type: 'chars' })
        heroMob.current?.nudge(1.4)
        if (reduceMotion()) return
        gsap.timeline()
          .fromTo(el.querySelector('.bk-oval'), { clipPath: 'ellipse(20% 14% at 50% 50%)' }, { clipPath: 'ellipse(50% 50% at 50% 50%)', duration: 1.8, ease: 'expo.out' }, 0)
          .from(el.querySelector('.bk-oval .fx-photo'), { scale: 1.3, duration: 2.4, ease: 'expo.out' }, 0)
          .from(el.querySelector('.bk-hero-mob'), { yPercent: -40, duration: 1.8, ease: 'elastic.out(1, .55)' }, .1)
          .from(split.chars, { yPercent: 60, opacity: 0, rotation: (i) => (i % 2 ? 8 : -8), duration: 1.3, stagger: .06, ease: 'back.out(2)' }, .45)
          .from(el.querySelectorAll('.bk-hero-k, .bk-hero-meta > *'), { y: 16, opacity: 0, duration: .9, stagger: .07, ease: 'power3.out' }, .8)
      })
    })
    return () => { ctx.revert(); split?.revert() }
  }, [open, inv.names.join('|')]) // eslint-disable-line

  /* ---------- scroll scenes ---------- */
  useIso(() => {
    const el = root.current
    if (!el || reduceMotion()) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.bk-rv', el).forEach(n => gsap.from(n, {
        y: 36, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: n, start: 'top 90%', once: true },
      }))
      gsap.utils.toArray('.bk-soft', el).forEach(n => gsap.from(n, {
        yPercent: 40, opacity: 0, filter: 'blur(10px)', duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: n, start: 'top 88%', once: true },
      }))
      gsap.utils.toArray('.bk-seam', el).forEach(n => gsap.from(n, { scaleX: 0, duration: 1.4, ease: 'power2.inOut', scrollTrigger: { trigger: n, start: 'top 92%', once: true } }))

      // birth card: slides in, stamp thumps down
      gsap.from('.bk-card', { y: 80, rotation: -6, opacity: 0, duration: 1.3, ease: 'power3.out', scrollTrigger: { trigger: '.bk-card', start: 'top 85%', once: true } })
      gsap.from('.bk-card-row', { opacity: 0, x: -14, duration: .7, stagger: .1, ease: 'power2.out', scrollTrigger: { trigger: '.bk-card', start: 'top 65%', once: true } })
      gsap.fromTo('.bk-stamp', { scale: 2.2, opacity: 0, rotation: 8 }, { scale: 1, opacity: .88, rotation: -14, duration: .5, ease: 'back.out(2.6)', scrollTrigger: { trigger: '.bk-card', start: 'top 45%', once: true } })
      gsap.from('.bk-tape', { scaleX: 0, duration: .6, ease: 'power2.out', scrollTrigger: { trigger: '.bk-card', start: 'top 60%', once: true } })

      // moments: soft reveal
      gsap.utils.toArray('.bk-mo-ph', el).forEach(n => gsap.fromTo(n, { clipPath: 'inset(18% 12% 18% 12% round 200px)' }, {
        clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'power2.out', duration: 1.6, scrollTrigger: { trigger: n, start: 'top 85%', once: true },
      }))

      // alla music box drifts in
      gsap.from('.bk-box', { y: 60, rotation: -4, opacity: 0, duration: 1.3, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.bk-alla', start: 'top 85%', once: true } })
      gsap.from('.bk-alla-lines li', { y: 20, opacity: 0, duration: .9, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: '.bk-alla-lines', start: 'top 88%', once: true } })

      // countdown pillows float in
      gsap.from('.bk-cd > div', { y: 50, opacity: 0, rotation: (i) => (i % 2 ? 6 : -6), duration: 1.2, stagger: .1, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.bk-cd', start: 'top 85%', once: true } })

      // ending
      gsap.fromTo('.bk-end-ph', { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.bk-end', start: 'top bottom', end: 'bottom bottom', scrub: true } })
    }, el)
    return () => ctx.revert()
  }, [])

  const cloud = (cls, w = 1200) => <div className={`bk-cloud ${cls}`}><Photo src={sky} w={w} /></div>

  return (
    <div ref={root} className={`invite t-beshik ${open ? 'is-open' : ''}`}>
      {!open && (
        <div className="bk-gate" ref={gate}>
          <div className="bk-g-baby" aria-hidden="true"><Photo src={inv.cover} w={1600} eager /></div>
          <div className="bk-g-sky l" aria-hidden="true"><Photo src={sky} w={1400} eager /></div>
          <div className="bk-g-sky r" aria-hidden="true"><Photo src={sky} w={1400} eager /></div>
          <div className="bk-g-cl l" aria-hidden="true"><Photo src={sky} w={900} eager /></div>
          <div className="bk-g-cl r" aria-hidden="true"><Photo src={sky} w={900} eager /></div>
          <div className="bk-g-veil" aria-hidden="true" />
          <div className="bk-g-tw" aria-hidden="true">{TWINKLES.slice(0, 6).map(([x, y, sz, d], i) => <Sparkle key={i} style={{ left: `${x}%`, top: `${y * .7 + 8}%`, width: sz, height: sz, animationDelay: `${d}s` }} />)}</div>
          <Mobile api={gateMob} className="bk-g-mob" />
          <div className="bk-g-text">
            <p className="bk-g-k">{inv.eventLabel}</p>
            <p className="bk-g-name">{name}</p>
            <p className="bk-g-sub">Kichkina dilbandimizning birinchi bayrami</p>
            <button type="button" className="bk-g-btn" data-open onClick={enter}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17.5V6l9-2v11" /><ellipse cx="6.8" cy="17.6" rx="2.6" ry="2" /><ellipse cx="15.8" cy="15.2" rx="2.6" ry="2" /></svg>
              Allani boshlash
            </button>
            <p className="bk-g-hint">Osmani barmog'ingiz bilan tebrating</p>
          </div>
        </div>
      )}

      <BkMusic music={music} />
      <Grain opacity={.05} />

      <main className="bk-main">
        {/* HERO */}
        <header className="bk-hero">
          <div className="bk-hero-sky" aria-hidden="true">{cloud('h1', 1600)}</div>
          <div className="bk-hero-art">
            <Mobile api={heroMob} className="bk-hero-mob" />
            <div className="bk-oval-wrap">
              <div className="bk-oval"><Photo src={inv.cover} w={1100} eager alt={name} /></div>
              <svg className="bk-oval-ring" viewBox="0 0 100 125" preserveAspectRatio="none" aria-hidden="true">
                <ellipse cx="50" cy="62.5" rx="49.6" ry="62" vectorEffect="non-scaling-stroke" />
                <ellipse cx="50" cy="62.5" rx="44.6" ry="57" className="st" vectorEffect="non-scaling-stroke" />
              </svg>
            </div>
          </div>
          <div className="bk-hero-text">
            <p className="bk-hero-k">{inv.eventLabel}ga taklif</p>
            <h1 className="bk-name" key={inv.names.join('|')}>{name}</h1>
            <div className="bk-hero-meta">
              <span>{date.weekday}, {date.day}-{date.month}</span>
              <span className="dot" aria-hidden="true" />
              <span>soat {date.time}</span>
            </div>
            <p className="bk-hero-hosts">Mezbonlar: {inv.hosts}</p>
          </div>
        </header>

        {/* GREETING */}
        <section className="bk-greet">
          <p className="bk-kicker bk-rv">{inv.greeting}</p>
          <ScrubText text={inv.message} className="bk-msg" />
          <div className="bk-seam" aria-hidden="true" />
          <p className="bk-sign bk-rv">{inv.hosts}</p>
        </section>

        {/* GUVOHNOMA */}
        <section className="bk-cert">
          <div className="bk-card">
            <span className="bk-card-hole" aria-hidden="true" />
            <div className="bk-card-head">
              <span className="t">Guvohnoma</span>
              <span className="n">№ {date.dd}{date.mm}</span>
            </div>
            <p className="bk-card-sub">Beshik to'y kartochkasi · Oila daftaridan</p>
            <figure className="bk-card-ph">
              <Photo src={g[1]} w={500} alt="Chaqaloq oyoqchalari" />
              <span className="bk-tape" aria-hidden="true" />
            </figure>
            <dl className="bk-card-rows">
              <div className="bk-card-row"><dt>Ismi</dt><dd>{name}</dd></div>
              <div className="bk-card-row"><dt>Ota-onasi</dt><dd>{inv.hosts}</dd></div>
              <div className="bk-card-row"><dt>Beshik to'yi</dt><dd>{date.day}-{date.month}, {date.year}</dd></div>
              <div className="bk-card-row"><dt>Mehmonlar</dt><dd>Siz — eng azizi</dd></div>
            </dl>
            <svg className="bk-stamp" viewBox="0 0 140 140" aria-hidden="true">
              <defs>
                <filter id="bkInk"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" /><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.6" /><feComposite in="SourceGraphic" operator="in" /></filter>
                <path id="bkArc" d="M70 70 m-50 0 a50 50 0 1 1 100 0 a50 50 0 1 1 -100 0" />
              </defs>
              <g filter="url(#bkInk)">
                <circle cx="70" cy="70" r="64" className="r1" /><circle cx="70" cy="70" r="59" className="r2" /><circle cx="70" cy="70" r="38" className="r2" />
                <text><textPath href="#bkArc" startOffset="0">BESHIK TO'Y · ALLOH ASRASIN · {date.year} ·</textPath></text>
                <path d="M78 52 a20 20 0 1 0 0 36 a16 16 0 1 1 0 -36Z" className="mn" />
                <path d="M88 60 l1.6 3.6 3.8.4 -2.9 2.5.9 3.8 -3.4 -2 -3.4 2 .9 -3.8 -2.9 -2.5 3.8 -.4Z" className="mn" />
              </g>
            </svg>
          </div>
          <p className="bk-cert-note bk-rv">Alloh bergan omonat — cheksiz baxt.</p>
        </section>

        {/* MOMENTS */}
        <section className="bk-moments">
          <figure className="bk-mo a" data-speed="-.08">
            <div className="bk-mo-ph"><Photo src={g[0]} w={900} alt="" /></div>
            <figcaption>Birinchi marta qo'limizni ushladi</figcaption>
          </figure>
          <figure className="bk-mo b" data-speed=".12">
            <div className="bk-mo-ph"><Photo src={g[2]} w={700} alt="" /></div>
            <figcaption>Buvisi to'qigan ko'rpacha</figcaption>
          </figure>
          <figure className="bk-mo c" data-speed="-.04">
            <div className="bk-mo-ph"><Photo src={g[5]} w={900} alt="" /></div>
            <figcaption>Uning kichkina olami</figcaption>
          </figure>
          <h2 className="bk-mo-title bk-soft">Kichkina<br /><em>mo'jizamiz</em></h2>
        </section>

        {/* SKY + COUNTDOWN */}
        <section className="bk-sky">
          <div className="bk-sky-layers" aria-hidden="true">
            <div className="bk-sky-far" data-speed=".5">{cloud('far', 1400)}</div>
            <div className="bk-sky-mid" data-speed="-.3">{cloud('mid', 1000)}</div>
            <div className="bk-sky-mid2" data-speed=".25">{cloud('mid2', 900)}</div>
            <div className="bk-sky-near" data-speed="-.7">{cloud('near', 1200)}</div>
            {TWINKLES.map(([x, y, s, d], i) => <Sparkle key={i} style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, animationDelay: `${d}s` }} />)}
          </div>
          <div className="bk-sky-in">
            <p className="bk-kicker bk-rv">{date.day}-{date.month}, {date.year}</p>
            <h2 className="bk-h2 bk-soft">Bayramgacha<br /><em>qoldi</em></h2>
            {inv.features?.countdown !== false && (left.done ? (
              <p className="bk-done">Bayram bo'lib o'tdi. Duolaringiz uchun rahmat!</p>
            ) : (
              <div className="bk-cd" role="timer" aria-label={`${left.d} kun ${left.h} soat ${left.m} daqiqa qoldi`}>
                {[[left.d, 'kun'], [left.h, 'soat'], [left.m, 'daqiqa'], [left.s, 'soniya']].map(([v, l]) => (
                  <div key={l}><b>{String(v).padStart(2, '0')}</b><span>{l}</span></div>
                ))}
              </div>
            ))}
          </div>
        </section>

        {/* ALLA + KALENDAR */}
        <section className="bk-when">
          <div className="bk-when-head">
            <p className="bk-kicker bk-rv">Beshik to'y kuni</p>
            <h2 className="bk-h2 bk-soft">{date.weekday},<br /><em>{date.day}-{date.month}</em></h2>
            <CalendarButton inv={inv} className="bk-cal bk-rv" />
          </div>
          <AllaBox name={name} music={music} />
        </section>

        {/* VENUE */}
        <section className="bk-venue">
          <div className="bk-venue-text">
            <p className="bk-kicker bk-rv">Manzil</p>
            <h2 className="bk-h2 bk-soft">{inv.venue.name}</h2>
            <p className="bk-venue-addr bk-rv">{inv.venue.address}</p>
          </div>
          <MapCard inv={inv} className="bk-map" />
        </section>

        {/* RSVP */}
        {inv.features?.rsvp !== false && (
          <section className="bk-rsvp">
            <div className="bk-rsvp-head">
              <p className="bk-kicker bk-rv">Javobingiz</p>
              <h2 className="bk-h2 bk-soft">Bayramimizga<br /><em>kelasizmi?</em></h2>
            </div>
            <div className="bk-pillow"><Rsvp inv={inv} confettiColors={['#9a86c9', '#cfe0f2', '#f3d6d8', '#fbf7f2', '#f3dfa6']} /></div>
          </section>
        )}

        {/* WISHES */}
        {inv.features?.wishes !== false && (
          <section className="bk-wish">
            <div className="bk-rsvp-head">
              <p className="bk-kicker bk-rv">{name} uchun</p>
              <h2 className="bk-h2 bk-soft">Duolar</h2>
              <p className="bk-sub bk-rv">Kichkintoyga eng ezgu duo va tilaklaringizni yozib qoldiring.</p>
            </div>
            <WishStack inv={inv} initial={inv.demo ? SAMPLE_WISHES : []} className="bk-wishes" />
          </section>
        )}

        {/* ENDING */}
        <section className="bk-end">
          <div className="bk-end-media" aria-hidden="true"><Photo src={g[4] || inv.cover} w={1800} className="bk-end-ph" /></div>
          <Mobile className="bk-end-mob" label="Beshik ustidagi osma" />
          <div className="bk-end-in">
            <h2 className="bk-end-t bk-soft">Allohim, umri<br /><em>uzoq bo'lsin</em></h2>
            <p className="bk-end-s bk-rv">Duo bilan, {inv.hosts}</p>
          </div>
        </section>

        <InviteCredit inv={inv} className="bk-credit" />
      </main>
    </div>
  )
}
