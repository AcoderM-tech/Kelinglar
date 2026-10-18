import { useEffect, useMemo, useRef, useState } from 'react'
import './oqshom.css'
import { formatDate, toInstant } from '../lib/date.js'
import { SAMPLE_WISHES } from '../data/invitations.js'
import {
  CalendarButton, Grain, InviteCredit, MapCard, Photo, Rsvp, ScrubText, WishStack,
  dprCap, gfonts, gsap, isLite, reduceMotion, ScrollTrigger, SplitText, useFonts, useGateState, useIso, useMusic, useSmoothScroll,
} from '../components/fx.jsx'

/*
 * Oqshom — "yulduzlar ostida" kechki to'y.
 * Darvoza: hilol oyga tegilsa, oy to'linadi va osmon ochiladi.
 * Imzo bo'limlari: ismlar bosh harflaridan yasalgan burj (yulduzlar birin-ketin ulanadi),
 * oy fazalari to'linib boradi, astrolabiya halqalari aylanib to'y sanasini ko'rsatadi.
 */

const FONTS = gfonts(
  'Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400;1,500',
  'Cinzel:wght@400;500;600',
  'Great+Vibes',
  'Jost:wght@300;400;500',
)

const U = (id) => `https://images.unsplash.com/photo-${id}`
// Unsplash (bepul litsenziya) — har biri tekshirilgan
const P = {
  sky: U('1514770643069-54183731a981'),       // yulduzli osmon ostida quchoqlashgan juftlik (siluet)
  embrace: U('1563212924-a28b88e03f82'),      // yulduzli osmon ostida
  candles: U('1641739266527-264f8a4e21b6'),   // kelin-kuyov shamlar oldida
  treeKiss: U('1637700941836-1d37c56e5615'),  // tunda daraxt ostida
  litTree: U('1549997966-5dd46b8e2b06'),      // chiroqli daraxt ostida
  milky: U('1765072133786-90f7e3e747bf'),     // Somon yo'li ostida kechki ziyofat
  aisle: U('1607861884586-c7cfaed16290'),     // chiroqli yo'lak, ochiq havodagi marosim
  chandelier: U('1592318072094-2694c98adb73'),// tungi qandil
  table: U('1754466511458-26a1d96d1c45'),     // shamlar va gullar bilan bezatilgan stol
}

const WEEK = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba']
const initialOf = (s) => {
  const ch = (s || '').trim().replace(/^[^A-Za-zÀ-žЀ-ӿ]+/, '').charAt(0)
  return ch ? ch.toLocaleUpperCase('uz') : ''
}

/* ------------------------------------------------------------------ */
/* yulduzli osmon (canvas)                                             */
/* ------------------------------------------------------------------ */
function StarSky() {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current
    const g = c.getContext('2d')
    const lite = isLite(), still = lite || reduceMotion()
    let w, h, dpr, stars = [], raf = 0, shoot = null, nextShoot = performance.now() + 4000
    const build = () => {
      dpr = dprCap()
      w = c.width = Math.round(innerWidth * dpr)
      h = c.height = Math.round(innerHeight * dpr)
      const n = Math.round(Math.min(lite ? 70 : 220, (innerWidth * innerHeight) / (lite ? 9000 : 5200)))
      let a = 4242
      const r = () => { a = (a * 16807) % 2147483647; return a / 2147483647 }
      stars = Array.from({ length: n }, () => {
        const big = r() > 0.94
        return { x: r() * w, y: r() * h * 1.4, s: (big ? 1.4 + r() * 1.2 : 0.4 + r() * 0.9) * dpr, p: r() * 6.28, sp: 0.6 + r() * 1.8, d: 0.04 + r() * 0.12, warm: r() > 0.7 }
      })
    }
    const draw = (t) => {
      g.clearRect(0, 0, w, h)
      const sy = (window.scrollY || 0) * dpr
      for (const s of stars) {
        const y = ((s.y - sy * s.d) % (h * 1.4) + h * 1.4) % (h * 1.4) - h * 0.2
        if (y < -4 || y > h + 4) continue
        const tw = still ? 0.8 : 0.55 + 0.45 * Math.sin(t * 0.001 * s.sp + s.p)
        g.globalAlpha = tw
        g.fillStyle = s.warm ? '#f3dfb0' : '#e8edff'
        g.beginPath(); g.arc(s.x, y, s.s, 0, 6.283); g.fill()
        if (s.s > 1.6 * dpr && !still) {
          g.globalAlpha = tw * 0.35
          g.fillRect(s.x - s.s * 3, y - 0.35 * dpr, s.s * 6, 0.7 * dpr)
          g.fillRect(s.x - 0.35 * dpr, y - s.s * 3, 0.7 * dpr, s.s * 6)
        }
      }
      if (!still) {
        if (!shoot && t > nextShoot) shoot = { x: Math.random() * w * 0.7 + w * 0.2, y: Math.random() * h * 0.35, life: 0 }
        if (shoot) {
          shoot.life += 0.018
          const k = shoot.life, len = 120 * dpr
          const x = shoot.x - k * 340 * dpr, y = shoot.y + k * 170 * dpr
          const grd = g.createLinearGradient(x, y, x + len, y - len / 2)
          grd.addColorStop(0, 'rgba(255,240,210,.9)'); grd.addColorStop(1, 'rgba(255,240,210,0)')
          g.globalAlpha = Math.sin(Math.min(1, k) * Math.PI)
          g.strokeStyle = grd; g.lineWidth = 1.4 * dpr
          g.beginPath(); g.moveTo(x, y); g.lineTo(x + len, y - len / 2); g.stroke()
          if (k >= 1) { shoot = null; nextShoot = t + 5000 + Math.random() * 7000 }
        }
      }
      g.globalAlpha = 1
    }
    const loop = (t) => { draw(t); raf = requestAnimationFrame(loop) }
    const start = () => { cancelAnimationFrame(raf); if (still) draw(0); else raf = requestAnimationFrame(loop) }
    const onVis = () => (document.hidden ? cancelAnimationFrame(raf) : start())
    const onScroll = () => { if (still) draw(0) }
    let rt
    const onResize = () => { clearTimeout(rt); rt = setTimeout(() => { build(); start() }, 150) }
    build(); start()
    addEventListener('resize', onResize)
    document.addEventListener('visibilitychange', onVis)
    if (still) addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(raf); clearTimeout(rt)
      removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVis)
      removeEventListener('scroll', onScroll)
    }
  }, [])
  return <canvas ref={ref} className="oq-sky" aria-hidden="true" />
}

/* ------------------------------------------------------------------ */
/* bosh harflardan burj                                                */
/* ------------------------------------------------------------------ */
const LAYOUT = { wide: { W: 640, H: 340 }, tall: { W: 400, H: 600 } }
function buildConstellation(letters, mode = 'wide') {
  const { W: CW, H: CH } = LAYOUT[mode]
  try {
    const c = document.createElement('canvas')
    c.width = CW; c.height = CH
    const g = c.getContext('2d', { willReadFrequently: true })
    const n = letters.length || 1
    const pos = n === 1 ? [[CW / 2, CH / 2]] : mode === 'tall' ? [[CW * 0.44, CH * 0.27], [CW * 0.56, CH * 0.73]] : [[CW * 0.25, CH / 2], [CW * 0.75, CH / 2]]
    const out = { stars: [], edges: [], links: [] }
    let seed = 7
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
    const groups = []
    letters.forEach((L, li) => {
      g.clearRect(0, 0, CW, CH)
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'
      g.font = `600 ${n === 1 ? 270 : mode === 'tall' ? 260 : 250}px Cinzel, "Cormorant Garamond", Georgia, serif`
      g.fillText(L, pos[li][0], pos[li][1] + 8)
      const d = g.getImageData(0, 0, CW, CH).data
      const cand = []
      for (let y = 0; y < CH; y += 6) for (let x = 0; x < CW; x += 6) if (d[(y * CW + x) * 4 + 3] > 150) cand.push([x, y])
      if (!cand.length) return
      // farthest point sampling
      const k = Math.min(cand.length, 12)
      let first = cand.reduce((b, p) => (p[0] + p[1] < b[0] + b[1] ? p : b), cand[0])
      const pick = [first]
      const dist = cand.map(p => Math.hypot(p[0] - first[0], p[1] - first[1]))
      while (pick.length < k) {
        let bi = 0
        for (let i = 1; i < cand.length; i++) if (dist[i] > dist[bi]) bi = i
        const p = cand[bi]; pick.push(p)
        for (let i = 0; i < cand.length; i++) dist[i] = Math.min(dist[i], Math.hypot(cand[i][0] - p[0], cand[i][1] - p[1]))
      }
      const base = out.stars.length
      pick.forEach(p => out.stars.push({ x: p[0], y: p[1], r: 1.6 + rnd() * 2.4 }))
      // Prim MST — chiziqlar qo'shilish tartibida (birin-ketin ulanadi)
      const inTree = [0], rest = pick.map((_, i) => i).slice(1)
      while (rest.length) {
        let best = null
        for (const a of inTree) for (const b of rest) {
          const dd = Math.hypot(pick[a][0] - pick[b][0], pick[a][1] - pick[b][1])
          if (!best || dd < best[2]) best = [a, b, dd]
        }
        out.edges.push([base + best[0], base + best[1]])
        inTree.push(best[1]); rest.splice(rest.indexOf(best[1]), 1)
      }
      groups.push({ base, pick })
    })
    // ikki harf orasida bitta nozik bog'lovchi chiziq
    if (groups.length === 2) {
      let best = null
      groups[0].pick.forEach((a, i) => groups[1].pick.forEach((b, j) => {
        const dd = Math.hypot(a[0] - b[0], a[1] - b[1])
        if (!best || dd < best[2]) best = [groups[0].base + i, groups[1].base + j, dd]
      }))
      out.links.push([best[0], best[1]])
    }
    return out
  } catch { return { stars: [], edges: [], links: [] } }
}

const modeNow = () => (typeof innerWidth !== 'undefined' && innerWidth < 700 ? 'tall' : 'wide')
function Constellation({ letters, mode }) {
  const key = letters.join('') + mode
  const [data, setData] = useState(() => buildConstellation(letters, mode))
  useEffect(() => {
    let alive = true
    setData(buildConstellation(letters, mode))
    document.fonts?.load('600 250px Cinzel').then(() => { if (alive) setData(buildConstellation(letters, mode)) }).catch(() => {})
    return () => { alive = false }
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
  const S = data.stars
  const { W: CW, H: CH } = LAYOUT[mode]
  return (
    <svg className="oq-const-svg" viewBox={`0 0 ${CW} ${CH}`} aria-hidden="true" data-k={key}>
      {data.links.map(([a, b], i) => <line key={`l${i}`} className="oq-cl-link" x1={S[a].x} y1={S[a].y} x2={S[b].x} y2={S[b].y} />)}
      {data.edges.map(([a, b], i) => <line key={`e${i}`} className="oq-cl-line" x1={S[a].x} y1={S[a].y} x2={S[b].x} y2={S[b].y} />)}
      {S.map((s, i) => (
        <g key={`s${i}`} className="oq-cl-star" transform={`translate(${s.x} ${s.y})`}>
          <circle r={s.r * 3.2} className="oq-cl-halo" />
          <path d={`M0 ${-s.r * 2.6} L${s.r * .5} ${-s.r * .5} L${s.r * 2.6} 0 L${s.r * .5} ${s.r * .5} L0 ${s.r * 2.6} L${-s.r * .5} ${s.r * .5} L${-s.r * 2.6} 0 L${-s.r * .5} ${-s.r * .5}Z`} className="oq-cl-spark" />
          <circle r={s.r * .9} className="oq-cl-core" />
        </g>
      ))}
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* oy fazalari                                                         */
/* ------------------------------------------------------------------ */
function moonLit(k, r) {
  // k — yoritilgan ulush (0..1), o'sib borayotgan oy (o'ng tomon yorug')
  if (k >= 0.999) return `M0 ${-r}A${r} ${r} 0 1 1 0 ${r}A${r} ${r} 0 1 1 0 ${-r}Z`
  const rx = Math.abs(1 - 2 * k) * r
  const sweep = k < 0.5 ? 0 : 1
  return `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${rx.toFixed(2)} ${r} 0 0 ${sweep} 0 ${-r}Z`
}
const PHASES = [0.06, 0.18, 0.34, 0.5, 0.66, 0.82, 0.94, 1]

function MoonRow() {
  return (
    <div className="oq-phases" aria-hidden="true">
      {PHASES.map((k, i) => (
        <svg key={i} viewBox="-22 -22 44 44" className="oq-phase">
          <circle r="18" className="oq-ph-dark" />
          <path d={moonLit(k, 18)} className="oq-ph-lit" filter="url(#oqGlowS)" />
        </svg>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* astrolabiya: oy, kun, soat halqalari                                */
/* ------------------------------------------------------------------ */
const SHORT_M = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyun', 'Iyul', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek']
function Ring({ items, r, cls, size = 11 }) {
  const step = 360 / items.length
  return (
    <g className={`oq-ring ${cls}`}>
      <circle r={r + size * 0.95} className="oq-ring-edge" />
      <circle r={r - size * 0.95} className="oq-ring-edge" />
      {items.map((t, i) => (
        <g key={i} transform={`rotate(${i * step})`}>
          <line y1={-(r + size * 0.95)} y2={-(r + size * 0.6)} className="oq-ring-tick" />
          <text y={-r} dy=".35em" textAnchor="middle" fontSize={size} className="oq-ring-t">{t}</text>
        </g>
      ))}
    </g>
  )
}

function Astrolabe({ month, day, hour }) {
  const days = useMemo(() => Array.from({ length: 31 }, (_, i) => i + 1), [])
  const hours = useMemo(() => Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0')), [])
  return (
    <svg className="oq-astro" viewBox="-200 -200 400 400" aria-hidden="true"
      data-m={month} data-d={day} data-h={hour}>
      <defs>
        <radialGradient id="oqAstroBg" r="1">
          <stop offset="0" stopColor="#16204a" />
          <stop offset="1" stopColor="#0b1230" />
        </radialGradient>
      </defs>
      <circle r="196" className="oq-astro-plate" fill="url(#oqAstroBg)" />
      <circle r="190" className="oq-ring-edge" />
      <g className="oq-astro-rete">
        {Array.from({ length: 72 }, (_, i) => (
          <line key={i} transform={`rotate(${i * 5})`} y1="-190" y2={i % 6 ? -185 : -180} className="oq-ring-tick" />
        ))}
      </g>
      <g className="oq-rot oq-rot-m"><Ring items={SHORT_M} r={160} cls="m" size={13} /></g>
      <g className="oq-rot oq-rot-d"><Ring items={days} r={118} cls="d" size={10.5} /></g>
      <g className="oq-rot oq-rot-h"><Ring items={hours} r={80} cls="h" size={10} /></g>
      {/* yulduz-ko'rsatkich */}
      <g className="oq-astro-needle">
        <path d="M0 -199 L7 -178 L0 -184 L-7 -178Z" />
        <line y1="-176" y2="-60" />
      </g>
      <circle r="44" className="oq-astro-hub" />
      <path d={moonLit(0.22, 22)} className="oq-astro-moon" transform="rotate(-18)" filter="url(#oqGlowS)" />
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* sanoq                                                               */
/* ------------------------------------------------------------------ */
function left(target) {
  const ms = Math.max(0, target - Date.now())
  return { done: ms === 0, d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60 }
}
function Countdown({ datetime }) {
  const target = toInstant(datetime).getTime()
  const [t, setT] = useState(() => left(target))
  useEffect(() => { const id = setInterval(() => setT(left(target)), 1000); return () => clearInterval(id) }, [target])
  if (t.done) return <p className="oq-clock-done">Oqshom bo'lib o'tdi. Tashrifingiz uchun rahmat!</p>
  return (
    <div className="oq-clock" role="timer" aria-label={`${t.d} kun ${t.h} soat ${t.m} daqiqa qoldi`}>
      {[[t.d, 'kun'], [t.h, 'soat'], [t.m, 'daqiqa'], [t.s, 'soniya']].map(([v, l], i) => (
        <div className="oq-clock-u" key={l}>
          {i > 0 && <i aria-hidden="true">✦</i>}
          <b>{String(v).padStart(2, '0')}</b>
          <span>{l}</span>
        </div>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* musiqa — hilol tugma                                                */
/* ------------------------------------------------------------------ */
function MoonToggle({ music }) {
  if (!music.has) return null
  return (
    <button type="button" className={`oq-music ${music.playing ? 'on' : ''}`} onClick={music.toggle}
      aria-label={music.playing ? "Musiqani to'xtatish" : 'Musiqani yoqish'}>
      <svg viewBox="-50 -50 100 100" aria-hidden="true">
        <defs><path id="oqMusRing" d="M0 0 m-40 0 a40 40 0 1 1 80 0 a40 40 0 1 1 -80 0" /></defs>
        <g className="oq-music-txt"><text><textPath href="#oqMusRing" textLength="248" lengthAdjust="spacing">MUSIQA ✦ MUSIQA ✦ MUSIQA ✦ </textPath></text></g>
        <circle r="27" className="oq-music-disc" />
        <path d={moonLit(0.3, 17)} className="oq-music-moon" transform="rotate(-25)" />
      </svg>
      <span className="oq-music-bars" aria-hidden="true"><i /><i /><i /></span>
    </button>
  )
}

/* ================================================================== */
export default function Oqshom({ inv, preview = false, embed = false }) {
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
  const letters = inv.names.map(initialOf).filter(Boolean).slice(0, 2)
  const namesKey = inv.names.join('|')
  const features = inv.features || {}
  const [, mo] = inv.datetime.split('T')[0].split('-').map(Number)
  const hour = Number((inv.datetime.split('T')[1] || '18:00').slice(0, 2))
  const longest = Math.max(...inv.names.map(n => n.length), 4)
  const nameScale = Math.min(1, 7.5 / longest)
  const lat = inv.venue?.lat, lng = inv.venue?.lng
  const coords = lat != null && lng != null
    ? `${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? 'Sh' : 'J'} · ${Math.abs(lng).toFixed(2)}° ${lng >= 0 ? 'Shq' : "G'"}`
    : `${f.time} · ${f.dd}.${f.mm}.${f.year}`
  const [cmode, setCmode] = useState(modeNow)
  useEffect(() => {
    const on = () => setCmode(modeNow())
    addEventListener('resize', on)
    return () => removeEventListener('resize', on)
  }, [])
  const weekday = WEEK[new Date(Date.UTC(f.year, Number(f.mm) - 1, f.day)).getUTCDay()]

  /* ---------------- gate: hilol → to'lin oy ---------------- */
  const openGate = () => {
    if (busy.current) return
    busy.current = true
    music.play()
    const el = gate.current
    if (!el || reduceMotion()) { setOpen(true); setGateOn(false); return }
    const q = gsap.utils.selector(el)
    const lit = q('.oq-g-lit')[0]
    const st = { k: 0.16 }
    const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } })
    tl.to(q('.oq-g-hint, .oq-g-top, .oq-g-bottom'), { autoAlpha: 0, y: 10, duration: 0.5, stagger: 0.05 }, 0)
      .to(st, { k: 1, duration: 1.4, ease: 'power2.inOut', onUpdate: () => lit.setAttribute('d', moonLit(st.k, 90)) }, 0.1)
      .to(q('.oq-g-glow'), { opacity: 1, scale: 1.6, duration: 1.4 }, 0.1)
      .to(q('.oq-g-orbit'), { rotation: 160, scale: 1.25, autoAlpha: 0, duration: 1.6, ease: 'power3.in' }, 0.2)
      .to(q('.oq-g-moon'), { scale: 9, duration: 1.1, ease: 'power3.in' }, 1.35)
      .to(q('.oq-g-flash'), { opacity: 1, duration: 0.5, ease: 'power1.in' }, 1.75)
      .call(() => setOpen(true), null, 2.2)
      .to(el, { autoAlpha: 0, duration: 0.8, ease: 'power1.out', onComplete: () => setGateOn(false) }, 2.25)
  }

  /* ---------------- hero intro ---------------- */
  useIso(() => {
    const el = root.current
    if (!open || !el || reduceMotion()) return
    const ctx = gsap.context(() => {
      const split = SplitText.create('.oq-name', { type: 'chars', charsClass: 'oq-ch' })
      const tl = gsap.timeline({ delay: preview ? 0.15 : 0.1 })
      tl.from('.oq-hero-bg', { scale: 1.12, autoAlpha: 0, duration: 2.2, ease: 'power2.out' }, 0)
        .from('.oq-orbit circle', { drawSVG: 0, duration: 2, ease: 'power2.inOut', stagger: 0.15 }, 0.1)
        .from('.oq-hero .oq-fade', { y: 18, autoAlpha: 0, duration: 1.1, ease: 'power3.out', stagger: 0.1 }, 0.3)
        .from(split.chars, { yPercent: 60, autoAlpha: 0, filter: 'blur(6px)', duration: 1.3, ease: 'power3.out', stagger: 0.045 }, 0.45)
        .from('.oq-amp', { scale: 0.4, autoAlpha: 0, rotation: -20, duration: 1.4, ease: 'power3.out' }, 0.9)
      return () => split.revert()
    }, el)
    return () => ctx.revert()
  }, [open, namesKey])

  /* ---------------- scroll choreography ---------------- */
  useIso(() => {
    const el = root.current
    if (!el || reduceMotion()) return
    const ctx = gsap.context(() => {
      // hero recedes
      gsap.to('.oq-hero-in', { yPercent: -10, autoAlpha: 0.2, ease: 'none', scrollTrigger: { trigger: '.oq-hero', start: 'top top', end: 'bottom top', scrub: true } })
      gsap.to('.oq-hero-bg img', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.oq-hero', start: 'top top', end: 'bottom top', scrub: true } })

      // letter photo
      gsap.fromTo('.oq-lt-frame', { clipPath: 'inset(22% 18% 22% 18% round 999px 999px 0 0)' }, {
        clipPath: 'inset(0% 0% 0% 0% round 999px 999px 0 0)', ease: 'none',
        scrollTrigger: { trigger: '.oq-lt-frame', start: 'top 92%', end: 'center 55%', scrub: true },
      })
      gsap.fromTo('.oq-lt-frame img', { scale: 1.3 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.oq-lt-frame', start: 'top bottom', end: 'bottom top', scrub: true } })

      // constellation — pinned, stars appear and connect one by one
      const lines = gsap.utils.toArray('.oq-cl-line')
      const stars = gsap.utils.toArray('.oq-cl-star')
      const tl = gsap.timeline({
        scrollTrigger: { trigger: '.oq-const', start: 'top top', end: () => `+=${innerHeight * 1.3}`, pin: '.oq-const-in', scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true },
      })
      tl.from(stars, { scale: 0, transformOrigin: '50% 50%', autoAlpha: 0, duration: 0.4, stagger: { each: 0.06, from: 'random' } }, 0)
        .from(lines, { drawSVG: 0, duration: 0.3, stagger: 0.12, ease: 'none' }, 0.6)
        .from('.oq-cl-link', { drawSVG: 0, autoAlpha: 0, duration: 0.5 }, '>-0.1')
        .from('.oq-const-label > *', { y: 16, autoAlpha: 0, duration: 0.4, stagger: 0.1 }, '>-0.2')
        .to('.oq-const-svg', { scale: 1.04, duration: 0.6, ease: 'sine.inOut' }, '>-0.3')

      // night photos drift
      gsap.utils.toArray('.oq-np').forEach((p, i) => {
        gsap.fromTo(p, { y: 60 + i * 30 }, { y: -40 - i * 20, ease: 'none', scrollTrigger: { trigger: '.oq-night', start: 'top bottom', end: 'bottom top', scrub: true } })
      })
      gsap.utils.toArray('.oq-night-line').forEach(n2 => {
        gsap.from(n2, { autoAlpha: 0, y: 30, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: n2, start: 'top 85%', once: true } })
      })

      // moon phases wax as you approach the date
      gsap.fromTo('.oq-ph-lit', { opacity: 0.08 }, {
        opacity: 1, stagger: 0.15, ease: 'none',
        scrollTrigger: { trigger: '.oq-phases', start: 'top 92%', end: 'bottom 45%', scrub: true },
      })

      // astrolabe rings align to the wedding date
      const sv = el.querySelector('.oq-astro')
      if (sv) {
        const m = +sv.dataset.m, d = +sv.dataset.d, h = +sv.dataset.h
        const tgt = { m: -((m - 1) * 30), d: -((d - 1) * (360 / 31)), h: -(h * 15) }
        const st = { trigger: '.oq-astro-wrap', start: 'top 85%', end: 'center 50%', scrub: 0.8 }
        gsap.fromTo('.oq-rot-m', { rotation: tgt.m + 140, svgOrigin: '0 0' }, { rotation: tgt.m, svgOrigin: '0 0', ease: 'power2.out', scrollTrigger: st })
        gsap.fromTo('.oq-rot-d', { rotation: tgt.d - 220, svgOrigin: '0 0' }, { rotation: tgt.d, svgOrigin: '0 0', ease: 'power2.out', scrollTrigger: st })
        gsap.fromTo('.oq-rot-h', { rotation: tgt.h + 260, svgOrigin: '0 0' }, { rotation: tgt.h, svgOrigin: '0 0', ease: 'power2.out', scrollTrigger: st })
        gsap.from('.oq-astro-needle', { autoAlpha: 0, duration: 1, scrollTrigger: { trigger: '.oq-astro-wrap', start: 'center 55%', once: true } })
        gsap.from('.oq-date-big > *', { y: 30, autoAlpha: 0, stagger: 0.1, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.oq-astro-wrap', start: 'center 60%', once: true } })
      }

      // venue arch
      gsap.fromTo('.oq-venue-ph', { clipPath: 'inset(14% 10% 0% 10% round 999px 999px 24px 24px)' }, {
        clipPath: 'inset(0% 0% 0% 0% round 999px 999px 24px 24px)', ease: 'none',
        scrollTrigger: { trigger: '.oq-venue-ph', start: 'top 90%', end: 'center 50%', scrub: true },
      })

      // section reveals
      gsap.utils.toArray('.oq-rv').forEach((n2) => {
        gsap.from(n2, { y: 40, autoAlpha: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: n2, start: 'top 88%', once: true } })
      })

      // ending
      gsap.fromTo('.oq-end-bg img', { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.oq-end', start: 'top bottom', end: 'bottom bottom', scrub: true } })
      gsap.from('.oq-end-in > *', { y: 40, autoAlpha: 0, stagger: 0.14, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: '.oq-end', start: 'top 50%', once: true } })
    }, el)
    return () => ctx.revert()
  }, [namesKey, cmode])

  useEffect(() => { if (open) requestAnimationFrame(() => ScrollTrigger.refresh()) }, [open])

  return (
    <div ref={root} className={`invite t-oqshom ${open ? 'is-open' : ''}`} style={{ '--oq-ns': nameScale }}>
      <StarSky />
      <svg className="oq-defs" width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <filter id="oqGlowS" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="2.4" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="oqGlowL" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="7" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
      </svg>

      {/* ============ GATE ============ */}
      {gateOn && (
        <div ref={gate} className="oq-g" onClick={openGate} role="dialog" aria-label="Taklifnomani ochish">
          <div className="oq-g-bg" aria-hidden="true"><Photo src={P.embrace} w={1400} eager /></div>
          <p className="oq-g-top">{inv.eventLabel} <i>✦</i> {f.dd}.{f.mm}.{f.year}</p>
          <button type="button" className="oq-g-moon" data-open onClick={(e) => { e.stopPropagation(); openGate() }} aria-label="Oyga teging — taklifnomani ochish">
            <span className="oq-g-glow" aria-hidden="true" />
            <svg viewBox="-130 -130 260 260" aria-hidden="true">
              <g className="oq-g-orbit">
                <circle r="122" />
                <circle r="108" strokeDasharray="2 7" />
                {Array.from({ length: 12 }, (_, i) => <circle key={i} r="2" cx={Math.sin(i * Math.PI / 6) * 122} cy={-Math.cos(i * Math.PI / 6) * 122} className="oq-g-dot" />)}
              </g>
              <circle r="90" className="oq-g-dark" />
              <path d={moonLit(0.16, 90)} className="oq-g-lit" filter="url(#oqGlowL)" />
            </svg>
            <span className="oq-g-ini">{letters.join(' · ')}</span>
          </button>
          <p className="oq-g-hint">Oyga teging</p>
          <div className="oq-g-bottom">
            <span className="oq-script">{inv.greeting || 'Aziz mehmonimiz'}</span>
            <small>bugun osmonda yana bir yulduz yonadi</small>
          </div>
          <span className="oq-g-flash" aria-hidden="true" />
        </div>
      )}

      {/* ============ HERO ============ */}
      <section className="oq-hero" aria-label="Taklifnoma">
        <div className="oq-hero-bg" aria-hidden="true"><Photo src={P.sky} w={2000} eager alt="" /></div>
        <div className="oq-hero-shade" aria-hidden="true" />
        <svg className="oq-orbit" viewBox="-300 -300 600 600" aria-hidden="true">
          <circle r="292" />
          <circle r="250" strokeDasharray="1 6" />
          <circle r="206" />
          <g className="oq-orbit-planet"><circle r="5" cy="-250" className="oq-planet" /></g>
          <g className="oq-orbit-planet p2"><circle r="3.2" cy="-206" className="oq-planet" /></g>
        </svg>
        <div className="oq-hero-in">
          <p className="oq-cap oq-fade">{inv.eventLabel} <i>✦</i> Taklifnoma</p>
          <p className="oq-hosts oq-fade">{inv.hosts}</p>
          <p className="oq-it oq-fade">{b ? 'farzandlari' : 'aziz farzandi'}</p>
          <h1 className="oq-names" key={namesKey}>
            <span className="oq-name">{a}</span>
            {b && <span className="oq-amp" aria-hidden="true">&amp;</span>}
            {b && <span className="oq-name">{b}</span>}
          </h1>
          <p className="oq-it oq-fade">nikoh oqshomiga sizni taklif etadi</p>
          <div className="oq-hero-date oq-fade">
            <span>{weekday}</span>
            <b>{f.day} {f.month}</b>
            <span>{f.year} · {f.time}</span>
          </div>
        </div>
        <div className="oq-scroll oq-fade" aria-hidden="true"><span /><small>Pastga</small></div>
      </section>

      {/* ============ LETTER ============ */}
      <section className="oq-sec oq-letter">
        <div className="oq-lt-text">
          <p className="oq-script oq-lt-greet oq-rv">{inv.greeting || 'Aziz mehmonimiz'},</p>
          <ScrubText text={inv.message} className="oq-lt-msg" />
          <div className="oq-lt-sign oq-rv">
            <span className="oq-cap">Hurmat bilan</span>
            <b>{inv.hosts}</b>
          </div>
        </div>
        <figure className="oq-lt-frame oq-rv">
          <Photo src={P.candles} w={1200} alt="Kelin-kuyov shamlar yonida" />
          <svg className="oq-lt-moon" viewBox="-30 -30 60 60" aria-hidden="true"><path d={moonLit(0.25, 26)} filter="url(#oqGlowS)" /></svg>
        </figure>
      </section>

      {/* ============ CONSTELLATION ============ */}
      <section className="oq-const" aria-label="Ismlaringiz burji">
        <div className="oq-const-in">
          <div className="oq-const-head">
            <span className="oq-cap">Osmon xaritasi</span>
            <h2 className="oq-h2">Ikki yulduz — <em>bitta burj</em></h2>
          </div>
          <div className={`oq-const-chart ${cmode}`}>
            <svg className="oq-grid" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              {Array.from({ length: 9 }, (_, i) => <line key={`h${i}`} x1="0" x2="100" y1={i * 12.5} y2={i * 12.5} />)}
              {Array.from({ length: 9 }, (_, i) => <line key={`v${i}`} y1="0" y2="100" x1={i * 12.5} x2={i * 12.5} />)}
              <path d="M-5 88 Q 50 30 105 72" className="oq-grid-ecl" />
            </svg>
            <Constellation letters={letters.length ? letters : ['✦']} mode={cmode} />
          </div>
          <div className="oq-const-label">
            <b>{letters.join(' ✦ ')}</b>
            <span>{coords}</span>
            <small>Ismlaringiz harflari osmonda yangi burjga aylandi</small>
          </div>
        </div>
      </section>

      {/* ============ NIGHT PHOTOS ============ */}
      <section className="oq-sec oq-night" aria-label="Oqshom manzaralari">
        <div className="oq-night-grid">
          <figure className="oq-np n1"><Photo src={P.milky} w={1100} alt="Yulduzli osmon ostida ziyofat" /></figure>
          <figure className="oq-np n2"><Photo src={P.litTree} w={900} alt="Chiroqli daraxt ostida" /></figure>
          <figure className="oq-np n3"><Photo src={P.treeKiss} w={900} alt="Tungi bog'da" /></figure>
        </div>
        <div className="oq-night-text">
          <p className="oq-night-line"><span className="oq-cap">I</span> Chiroqlar birin-ketin yonadi</p>
          <p className="oq-night-line"><span className="oq-cap">II</span> Kuy sekin yangraydi</p>
          <p className="oq-night-line"><span className="oq-cap">III</span> Oqshom faqat siz bilan to'ladi</p>
        </div>
      </section>

      {/* ============ DATE: moon phases + astrolabe ============ */}
      <section className="oq-sec oq-date">
        <span className="oq-cap oq-rv">To'yimizgacha</span>
        <h2 className="oq-h2 oq-rv">Oy to'linguncha <em>qolgan vaqt</em></h2>
        <MoonRow />
        <div className="oq-astro-wrap">
          <Astrolabe month={mo} day={f.day} hour={hour} />
        </div>
        <div className="oq-date-big">
          <span className="oq-cap">{weekday}</span>
          <b>{f.day} {f.month} <em>{f.year}</em></b>
          <span className="oq-cap">soat {f.time}</span>
        </div>
        {features.countdown !== false && <div className="oq-rv"><Countdown datetime={inv.datetime} /></div>}
        <div className="oq-rv"><CalendarButton inv={inv} className="oq-cal" /></div>
      </section>

      {/* ============ VENUE ============ */}
      <section className="oq-sec oq-venue">
        <figure className="oq-venue-ph"><Photo src={P.aisle} w={1400} alt="Chiroqli yo'lak" /></figure>
        <div className="oq-venue-head oq-rv">
          <span className="oq-cap">Manzil</span>
          <h2 className="oq-h2">{inv.venue.name}</h2>
          {inv.venue.address && <p>{inv.venue.address}</p>}
        </div>
        <div className="oq-rv"><MapCard inv={inv} className="oq-map" /></div>
      </section>

      {/* ============ RSVP ============ */}
      {features.rsvp !== false && (
        <section className="oq-sec oq-rsvp" id="oq-reply">
          <div className="oq-rsvp-card oq-rv">
            <span className="oq-cap">Javobingiz</span>
            <h2 className="oq-h2">Kelasizmi?</h2>
            <p className="oq-rsvp-sub">Har bir mehmon — bizning osmonimizdagi bir yulduz</p>
            <Rsvp inv={inv} confettiColors={['#d9b56a', '#f4e6c2', '#c9d2ee', '#ffffff']} confettiShapes={['star', 'circle']} className="oq-rsvp-form" />
          </div>
        </section>
      )}

      {/* ============ WISHES ============ */}
      {features.wishes !== false && (
        <section className="oq-sec oq-wish">
          <div className="oq-wish-head oq-rv">
            <span className="oq-script">tilaklar</span>
            <h2 className="oq-h2">Yulduzga <em>tilak</em></h2>
            <p>Yosh oilaga eng iliq so'zlaringizni qoldiring</p>
          </div>
          <div className="oq-rv"><WishStack inv={inv} initial={inv.demo ? SAMPLE_WISHES : []} className="oq-wishes" /></div>
        </section>
      )}

      {/* ============ ENDING ============ */}
      <section className="oq-end">
        <div className="oq-end-bg" aria-hidden="true"><Photo src={P.table} w={2000} /></div>
        <div className="oq-end-in">
          <svg className="oq-end-moon" viewBox="-40 -40 80 80" aria-hidden="true"><path d={moonLit(1, 30)} filter="url(#oqGlowL)" /></svg>
          <p className="oq-cap light">Sizni yulduzlar ostida kutamiz</p>
          <p className="oq-end-names"><span>{a}</span>{b && <><span className="oq-amp sm">&amp;</span><span>{b}</span></>}</p>
          <p className="oq-end-date">{f.dd} · {f.mm} · {f.year}</p>
        </div>
      </section>

      <InviteCredit inv={inv} className="oq-credit" />
      <MoonToggle music={music} />
      <Grain opacity={0.06} />
    </div>
  )
}

