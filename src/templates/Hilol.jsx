import { useEffect, useMemo, useRef, useState } from 'react'
import './hilol.css'
import { formatDate, toInstant } from '../lib/date.js'
import { SAMPLE_WISHES } from '../data/invitations.js'
import {
  CalendarButton, GoldText, Grain, InviteCredit, MapCard, Photo, Rsvp, ScrubText, WishStack,
  gfonts, gsap, ScrollTrigger, SplitText, reduceMotion, useFonts, useGateState, useIso, useMusic, useSmoothScroll,
} from '../components/fx.jsx'

/*
  HILOL — Iftorlik. "Ramazon kechalari".
  Mehrob ravog'i orqali hilolga qaraymiz; bosganda fonus yonadi va kamera ravoqdan o'tib ketadi.
  Imzo: skroll bilan fonus-derazalar birin-ketin yonadi; "Iftorgacha" — quyosh yoy bo'ylab botadi.
*/

const FONTS = gfonts('Aref+Ruqaa:wght@400;700', 'Marcellus', 'Manrope:wght@300;400;500;600;700')

/* ---------------- arch geometry (pointed / mehrob) ---------------- */
const bz = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d }
/** rise — ravoq balandligi (element balandligiga nisbatan %), polygon clip-path qaytaradi */
function archClip(rise, n = 22) {
  const pts = ['0% 100%']
  for (let i = 0; i <= n; i++) {
    const t = i / n
    pts.push(`${bz(0, 0, 34, 50, t).toFixed(2)}% ${bz(rise, rise * .42, rise * .1, 0, t).toFixed(2)}%`)
  }
  for (let i = n - 1; i >= 0; i--) {
    const t = i / n
    pts.push(`${(100 - bz(0, 0, 34, 50, t)).toFixed(2)}% ${bz(rise, rise * .42, rise * .1, 0, t).toFixed(2)}%`)
  }
  pts.push('100% 100%')
  return `polygon(${pts.join(',')})`
}
/** SVG yo'li (viewBox 0 0 100 100, preserveAspectRatio none). k — ichkariga surilish (eni %), ratio = w/h */
function archD(k, rise, ratio) {
  const x0 = k, x1 = 100 - k, y0 = k * ratio, r = rise * (x1 - x0) / 100
  const w = x1 - x0
  return `M${x0} 101 L${x0} ${y0 + r} C${x0} ${y0 + r * .42} ${x0 + w * .34} ${y0 + r * .1} 50 ${y0} C${x1 - w * .34} ${y0 + r * .1} ${x1} ${y0 + r * .42} ${x1} ${y0 + r} L${x1} 101`
}

function Arch({ ratio = .68, rise = 30, className = '', children, frame = true, style }) {
  const clip = useMemo(() => archClip(rise), [rise])
  return (
    <div className={`hl-arch ${className}`} style={{ aspectRatio: String(ratio), ...style }}>
      <div className="hl-arch-in" style={{ clipPath: clip, WebkitClipPath: clip }}>{children}</div>
      {frame && (
        <svg className="hl-arch-frame" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d={archD(-3.2, rise, ratio)} className="o" vectorEffect="non-scaling-stroke" />
          <path d={archD(-1.4, rise, ratio)} className="m" vectorEffect="non-scaling-stroke" />
          <path d={archD(2.2, rise, ratio)} className="i" vectorEffect="non-scaling-stroke" />
        </svg>
      )}
    </div>
  )
}

/* ---------------- ornaments ---------------- */
const Star8 = ({ r = 7 }) => (
  <g>
    <rect x={-r * .7} y={-r * .7} width={r * 1.4} height={r * 1.4} />
    <rect x={-r * .7} y={-r * .7} width={r * 1.4} height={r * 1.4} transform="rotate(45)" />
    <circle r={r * .22} className="dot" />
  </g>
)
function Orn({ className = '' }) {
  return (
    <svg className={`hl-orn ${className}`} viewBox="0 0 220 24" aria-hidden="true">
      <path d="M2 12 H86 M134 12 H218" />
      <path d="M70 12 l8 -4 l8 4 l-8 4z M134 12 l8 -4 l8 4 l-8 4z" />
      <g transform="translate(110 12)"><Star8 r={9} /></g>
    </svg>
  )
}

/** Fanus — nozik o'yma chiziqlar bilan chizilgan osma fonus. */
function Fanus({ className = '' }) {
  return (
    <svg className={`hl-fanus ${className}`} viewBox="0 0 60 150" aria-hidden="true">
      <defs>
        <radialGradient id="hlFlame" cx="50%" cy="58%" r="60%">
          <stop offset="0" stopColor="#fff4d6" />
          <stop offset=".35" stopColor="#ffc96b" />
          <stop offset=".75" stopColor="#d9822b" />
          <stop offset="1" stopColor="#6b3410" />
        </radialGradient>
      </defs>
      <path className="chain" d="M30 0 V34" />
      <circle className="ln" cx="30" cy="38" r="4" />
      <path className="cap" d="M17 62 Q18 47 30 43 Q42 47 43 62 Z" />
      <path className="ln" d="M30 43 V40" />
      <rect className="cap" x="13" y="62" width="34" height="5" rx="1" />
      <path className="glass" d="M15 67 H45 L41 116 H19 Z" />
      <path className="glass-on" d="M15 67 H45 L41 116 H19 Z" />
      <g className="ln">
        <path d="M15 67 H45 L41 116 H19 Z" />
        <path d="M25 67 L24 116 M35 67 L36 116" />
        <path d="M17 82 Q22 72 25 82 M25 82 Q30 72 35 82 M35 82 Q40 72 43 82" />
        <path d="M18 100 H42" />
      </g>
      <rect className="cap" x="17" y="116" width="26" height="5" rx="1" />
      <path className="cap" d="M21 121 H39 L33 133 H27 Z" />
      <path className="ln" d="M30 133 V146" />
      <circle className="cap" cx="30" cy="147" r="2.2" />
    </svg>
  )
}

/* ---------------- countdown ---------------- */
function useRemain(target) {
  const calc = () => {
    const ms = Math.max(0, target - Date.now())
    return { done: ms === 0, d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60 }
  }
  const [t, setT] = useState(calc)
  useEffect(() => { const id = setInterval(() => setT(calc()), 1000); return () => clearInterval(id) }, [target]) // eslint-disable-line
  return t
}

/** Quyosh yo'li: yoy bo'ylab quyosh iftor vaqtiga qarab botadi (skroll bilan). */
function SunPath({ iftar }) {
  const CX = 200, CY = 196, R = 168
  const pt = (deg, r = R) => [CX + r * Math.cos(deg * Math.PI / 180), CY - r * Math.sin(deg * Math.PI / 180)]
  const ticks = []
  for (let a = 0; a <= 180; a += 7.5) {
    const big = a % 45 === 0
    const [x1, y1] = pt(a, R + 4), [x2, y2] = pt(a, R + (big ? 14 : 9))
    ticks.push(<line key={a} x1={x1} y1={y1} x2={x2} y2={y2} className={big ? 'big' : ''} />)
  }
  const lab = (deg, text, anchor = 'middle', r = R + 26) => { const [x, y] = pt(deg, r); return <text x={x} y={y} textAnchor={anchor}>{text}</text> }
  const rays = Array.from({ length: 16 }, (_, i) => {
    const a = i * 22.5 * Math.PI / 180, r1 = 13, r2 = i % 2 ? 19 : 24
    return <line key={i} x1={Math.cos(a) * r1} y1={Math.sin(a) * r1} x2={Math.cos(a) * r2} y2={Math.sin(a) * r2} />
  })
  return (
    <svg className="hl-sunpath" viewBox="0 0 400 236" aria-hidden="true">
      <defs>
        <radialGradient id="hlDusk" cx="100%" cy="100%" r="80%">
          <stop offset="0" stopColor="#f0a24a" stopOpacity=".95" />
          <stop offset=".35" stopColor="#b8552f" stopOpacity=".45" />
          <stop offset="1" stopColor="#18224a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="hlSun" cx="45%" cy="40%" r="60%">
          <stop offset="0" stopColor="#fff3cf" />
          <stop offset=".6" stopColor="#f0be62" />
          <stop offset="1" stopColor="#b9772a" />
        </radialGradient>
        <clipPath id="hlSky"><rect x="0" y="0" width="400" height={CY} /></clipPath>
      </defs>
      <rect className="hl-sp-dusk" x="0" y="0" width="400" height={CY} fill="url(#hlDusk)" />
      <g className="hl-sp-stars">
        {[[60, 60], [96, 30], [140, 76], [300, 40], [250, 92], [340, 110], [40, 130], [190, 46]].map(([x, y], i) => (
          <path key={i} d={`M${x} ${y - 3} L${x + .8} ${y - .8} L${x + 3} ${y} L${x + .8} ${y + .8} L${x} ${y + 3} L${x - .8} ${y + .8} L${x - 3} ${y} L${x - .8} ${y - .8}Z`} />
        ))}
      </g>
      <path className="hl-sp-moon" d="M128 86 a26 26 0 1 0 22 -40 a21 21 0 1 1 -22 40Z" />
      <path className="hl-sp-arc" d={`M${CX - R} ${CY} A${R} ${R} 0 0 1 ${CX + R} ${CY}`} />
      <path className="hl-sp-done" d={`M${CX - R} ${CY} A${R} ${R} 0 0 1 ${CX + R} ${CY}`} pathLength="100" />
      <g className="hl-sp-ticks">{ticks}</g>
      <g className="hl-sp-labels">
        <text x={CX - R} y={CY + 26} textAnchor="start">Saharlik</text>
        {lab(90, 'Peshin')}
        {lab(45, 'Asr', 'start')}
      </g>
      <g clipPath="url(#hlSky)">
        <g className="hl-sp-sun" transform={`translate(${pt(62)[0]} ${pt(62)[1]})`}>
          <circle r="34" className="halo" />
          <g className="rays">{rays}</g>
          <circle r="11" fill="url(#hlSun)" />
          <circle r="11" className="rim" />
        </g>
      </g>
      <line className="hl-sp-horizon" x1="0" y1={CY} x2="400" y2={CY} />
      <g className="hl-sp-iftor" transform={`translate(${CX + R} ${CY})`}>
        <line y1="-6" y2="8" />
        <text x="0" y="28" textAnchor="end">Iftor · {iftar}</text>
      </g>
    </svg>
  )
}

/* ---------------- music (brass medallion) ---------------- */
function HlMusic({ music }) {
  if (!music.has) return null
  return (
    <button type="button" className={`hl-music ${music.playing ? 'on' : ''}`} onClick={music.toggle}
      aria-label={music.playing ? "Musiqani to'xtatish" : 'Musiqani yoqish'}>
      <svg viewBox="0 0 44 44" aria-hidden="true">
        <circle cx="22" cy="22" r="20.5" className="ring" />
        <circle cx="22" cy="22" r="17" className="ring2" />
        <g className="bars"><rect x="14" y="15" width="2.2" height="14" rx="1.1" /><rect x="18.6" y="12" width="2.2" height="20" rx="1.1" /><rect x="23.2" y="16" width="2.2" height="12" rx="1.1" /><rect x="27.8" y="13" width="2.2" height="18" rx="1.1" /></g>
      </svg>
    </button>
  )
}

/* Oy fazasi: hijriy oyning kuni bo'yicha (1 — yangi hilol, 15 — to'lin oy). Ma'lumot so'ramaydi. */
function moonPhase(day) {
  const n = Math.min(30, Math.max(1, parseInt(day, 10) || 1))
  const k = (n - 1) / 29.53 // 0..1
  const name = n <= 3 ? 'yangi hilol' : n <= 10 ? "o'sayotgan hilol" : n <= 13 ? "to'lishayotgan oy" : n <= 16 ? "to'lin oy" : n <= 22 ? 'kamayayotgan oy' : 'eski hilol'
  return { n, k, name }
}

/* yoritilgan qism SVG yo'li (r=40): k=0 yangi, .5 to'lin, 1 yana yangi */
function moonPath(k, r = 40) {
  const waxing = k < .5
  const f = Math.cos(k * 2 * Math.PI) // 1 → -1 → 1
  const rx = Math.abs(f) * r
  const sweepOuter = waxing ? 1 : 0
  const sweepInner = (waxing ? f > 0 : f < 0) ? 0 : 1
  return `M0 ${-r} A${r} ${r} 0 0 ${sweepOuter} 0 ${r} A${rx.toFixed(2)} ${r} 0 0 ${sweepInner} 0 ${-r}Z`
}

function MoonCalendar({ date, hijri, hDay }) {
  const ph = moonPhase(hDay)
  return (
    <div className="hl-moon">
      <svg viewBox="-50 -50 100 100" className="hl-moon-svg" aria-hidden="true">
        <defs>
          <radialGradient id="hlMoonG" cx="40%" cy="38%" r="70%">
            <stop offset="0" stopColor="#fff4d6" /><stop offset=".6" stopColor="#f2d58f" /><stop offset="1" stopColor="#c99a45" />
          </radialGradient>
        </defs>
        <circle r="46" className="hl-moon-halo" />
        <circle r="40" className="hl-moon-dark" />
        <path d={moonPath(ph.k)} fill="url(#hlMoonG)" className="hl-moon-lit" />
      </svg>
      <div className="hl-moon-dates">
        <div><small>Milodiy</small><b>{date.day}-{date.month}</b><span>{date.year} · {date.weekday}</span></div>
        <span className="hl-moon-eq" aria-hidden="true">≡</span>
        <div><small>Hijriy</small><b>{hijri.split(',')[0] || '—'}</b><span>{hijri.split(',')[1]?.trim() || ''} h.</span></div>
      </div>
      <p className="hl-moon-cap">Ramazonning {ph.n}-kechasi — osmonda {ph.name}</p>
      <p className="hl-moon-iftar"><span>Iftor</span><b>{date.time}</b></p>
    </div>
  )
}

const LAMPS = [
  { ar: 'صبر', t: 'Sabr', s: "Kun bo'yi tutilgan ro'za — sabrning nuri." },
  { ar: 'شكر', t: 'Shukr', s: "Bir qultum suv, bir dona xurmo — shukrning nuri." },
  { ar: 'بركة', t: 'Baraka', s: "Birga yozilgan dasturxon — barakaning nuri." },
]

export default function Hilol({ inv, preview = false, embed = false }) {
  useFonts(FONTS)
  const root = useRef(null)
  const gate = useRef(null)
  const opening = useRef(false)
  const [open, setOpen] = useGateState(preview)
  const music = useMusic(inv.music, embed)
  useSmoothScroll(open && !embed)

  const date = formatDate(inv.datetime)
  const hijri = inv.extra?.hijri || ''
  const [hDay, hYear] = useMemo(() => {
    const m = hijri.split(',')
    return [m[0]?.trim() || '', m[1]?.trim() || '']
  }, [hijri])
  const g = inv.gallery || []
  const lampPhotos = [inv.cover, g[0], g[1]].filter(Boolean)
  const galleryItems = [
    [g[2], 'Hilol', "Ramazonning birinchi kechasi"],
    [g[4], 'Choy', 'Samovar, xurmo va suhbat'],
    [g[0], 'Fonuslar', "Ko'chalar nurga to'ladi"],
    [g[1], "Yo'lak", 'Naqshlar soyasi'],
    [g[5], "Qur'on", 'Xatm va duolar'],
  ].filter(x => x[0])
  const target = toInstant(inv.datetime).getTime()
  const left = useRemain(target)

  /* ---------- gate: lantern blooms, camera dollies through the arch ---------- */
  const enter = () => {
    if (opening.current) return
    opening.current = true
    music.play()
    const el = gate.current
    if (!el || reduceMotion()) { gsap.to(el, { opacity: 0, duration: .5, onComplete: () => setOpen(true) }); return }
    const q = (s) => el.querySelectorAll(s)
    const a = el.querySelector('.hl-g-arch').getBoundingClientRect()
    const ox = a.left + a.width / 2, oy = a.top + a.height * .6
    gsap.timeline({ onComplete: () => setOpen(true) })
      .to(q('.hl-g-btn'), { opacity: 0, scale: .96, duration: .35, ease: 'power2.in' }, 0)
      .to(q('.hl-fanus .glass-on'), { opacity: 1, duration: .5, ease: 'power2.out' }, 0)
      .fromTo(q('.hl-g-bloom'), { opacity: 0, scale: .4 }, { opacity: 1, scale: 1.5, duration: 1, ease: 'power2.out' }, 0)
      .to(q('.hl-g-flash'), { opacity: .7, duration: .7, ease: 'power2.out' }, .15)
      .to(q('.hl-g-top, .hl-g-text > *'), { opacity: 0, y: -16, duration: .6, stagger: .04, ease: 'power2.in' }, .45)
      .to(q('.hl-g-scene'), { scale: 9, duration: 1.75, ease: 'power3.in', transformOrigin: `${ox}px ${oy}px` }, .7)
      .to(q('.hl-g-sky .fx-photo'), { scale: 1.3, duration: 1.75, ease: 'power2.in' }, .7)
      .to(q('.hl-g-flash'), { opacity: 0, duration: .8 }, 1.2)
      .to(el, { opacity: 0, duration: .6, ease: 'power1.inOut' }, 2.05)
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
        split = SplitText.create(el.querySelectorAll('.hl-hero-host'), { type: 'chars' })
        if (reduceMotion()) return
        gsap.timeline({ delay: preview ? 0 : .05 })
          .from(el.querySelector('.hl-hero-ph'), { scale: 1.18, duration: 2.8, ease: 'expo.out' }, 0)
          .fromTo(el.querySelector('.hl-hero-bloom'), { opacity: 0 }, { opacity: .7, duration: 2.4, ease: 'power2.inOut' }, .2)
          .from(el.querySelectorAll('.hl-hero-title .ln > span'), { yPercent: 110, duration: 1.4, stagger: .12, ease: 'expo.out' }, .25)
          .from(split.chars, { opacity: 0, y: 12, duration: .8, stagger: .025, ease: 'power3.out' }, .5)
          .from(el.querySelectorAll('.hl-hero-k, .hl-hero-dates > *, .hl-hero-scroll'), { opacity: 0, y: 18, duration: 1, stagger: .08, ease: 'power3.out' }, .7)
      })
    })
    return () => { ctx.revert(); split?.revert() }
  }, [open, inv.names.join('|')]) // eslint-disable-line

  /* ---------- scroll scenes ---------- */
  useIso(() => {
    const el = root.current
    if (!el) return
    if (reduceMotion()) { el.classList.add('hl-still'); return }
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()

      // hero parallax
      gsap.to('.hl-hero-ph, .hl-hero-bloom', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.hl-hero', start: 'top top', end: 'bottom top', scrub: true } })
      gsap.fromTo('.hl-hero-in', { yPercent: 0, opacity: 1 }, { yPercent: -18, opacity: 0, ease: 'none', immediateRender: false, scrollTrigger: { trigger: '.hl-hero', start: '35% top', end: 'bottom top', scrub: true } })

      // masked line reveals + soft reveals
      gsap.utils.toArray('.hl-mask', el).forEach(n => gsap.from(n.children, {
        yPercent: 110, duration: 1.3, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: n, start: 'top 88%', once: true },
      }))
      gsap.utils.toArray('.hl-rv', el).forEach(n => gsap.from(n, {
        y: 40, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: n, start: 'top 90%', once: true },
      }))
      gsap.utils.toArray('.hl-orn', el).forEach(n => gsap.from(n.querySelectorAll('path, g'), {
        drawSVG: 0, opacity: 0, duration: 1.4, stagger: .1, ease: 'power2.out', scrollTrigger: { trigger: n, start: 'top 90%', once: true },
      }))

      // SIGNATURE 1 — lanterns switch on one by one
      const lamps = gsap.utils.toArray('.hl-lamp', el)
      gsap.set('.hl-lamp-cap', { opacity: 0, y: 14 })
      const lampTl = gsap.timeline({
        scrollTrigger: { trigger: '.hl-lamps', start: 'top top', end: '+=200%', pin: true, scrub: .7, anticipatePin: 1 },
      })
      lamps.forEach((l, i) => {
        const at = i * 1.25
        lampTl
          .to(l.querySelector('.lit'), { keyframes: { opacity: [0, .7, .15, .85, .4, 1], easeEach: 'none' }, duration: .8 }, at)
          .to(l.querySelector('.bloom'), { keyframes: { opacity: [0, .9, .2, 1, .7], easeEach: 'none' }, duration: .9 }, at)
          .to(l.querySelector('.halo'), { opacity: .85, duration: .9, ease: 'power1.out' }, at + .1)
          .to(l.querySelector('.base'), { opacity: 0, duration: .6 }, at + .3)
          .fromTo(l, { '--on': 0 }, { '--on': 1, duration: .6 }, at)
          .to(el.querySelectorAll('.hl-lamp-cap')[i], { opacity: 1, y: 0, duration: .5 }, at + .2)
        if (i > 0) lampTl.to(el.querySelectorAll('.hl-lamp-cap')[i - 1], { opacity: 0, y: -10, duration: .4 }, at)
      })
      lampTl.to('.hl-lamps-wash', { opacity: 1, duration: 1 }, lamps.length * 1.25 - .6)
        .to('.hl-lamps-count i', { scaleX: 1, ease: 'none', duration: lamps.length * 1.25 + .4 }, 0)
        .to({}, { duration: .4 })

      // SIGNATURE 2 — sun sets along the arc toward iftar
      const sun = el.querySelector('.hl-sp-sun')
      if (sun) {
        const CX = 200, CY = 196, R = 168
        const done = el.querySelector('.hl-sp-done')
        const st = { a: 62 }
        const draw = () => {
          const r = st.a * Math.PI / 180
          sun.setAttribute('transform', `translate(${CX + R * Math.cos(r)} ${CY - R * Math.sin(r)})`)
          done.style.strokeDashoffset = String(100 - Math.min(100, (180 - st.a) / 180 * 100))
        }
        draw()
        gsap.timeline({ scrollTrigger: { trigger: '.hl-sun', start: 'top 65%', end: 'center 35%', scrub: .8 } })
          .to(st, { a: -9, ease: 'none', onUpdate: draw, duration: 1 }, 0)
          .fromTo('.hl-sp-dusk', { opacity: .15 }, { keyframes: { opacity: [.15, .6, 1, .35], easeEach: 'none' }, duration: 1 }, 0)
          .fromTo('.hl-sp-moon, .hl-sp-stars', { opacity: 0 }, { opacity: 1, duration: .25 }, .78)
          .fromTo('.hl-sun-bg', { opacity: 0 }, { opacity: 1, duration: .5 }, .5)
          .fromTo('.hl-sp-iftor', { opacity: .35 }, { opacity: 1, duration: .15 }, .85)
      }

      // colonnade gallery — horizontal
      const track = el.querySelector('.hl-gal-track')
      if (track) {
        const dist = () => Math.max(0, track.scrollWidth - innerWidth)
        const horiz = gsap.to(track, {
          x: () => -dist(), ease: 'none',
          scrollTrigger: { trigger: '.hl-gal', start: 'top top', pin: true, scrub: .8, end: () => `+=${dist()}`, invalidateOnRefresh: true },
        })
        gsap.utils.toArray('.hl-gal-item', el).forEach(it => {
          gsap.fromTo(it.querySelector('.fx-photo'), { xPercent: -8 }, {
            xPercent: 8, ease: 'none',
            scrollTrigger: { trigger: it, containerAnimation: horiz, start: 'left right', end: 'right left', scrub: true },
          })
        })
      }

      // oy taqvimi
      gsap.from('.hl-moon-svg', { rotate: -40, scale: .6, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.hl-tt', start: 'top 70%', once: true } })
      gsap.from('.hl-moon-dates > *, .hl-moon-cap, .hl-moon-iftar', { opacity: 0, y: 20, duration: .9, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: '.hl-tt', start: 'top 62%', once: true } })

      // dua
      gsap.fromTo('.hl-dua-ph', { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.hl-dua', start: 'top bottom', end: 'bottom top', scrub: true } })
      gsap.from('.hl-dua-tr .ln > span', { yPercent: 110, opacity: 0, duration: 1.3, stagger: .18, ease: 'expo.out', scrollTrigger: { trigger: '.hl-dua-tr', start: 'top 80%', once: true } })

      // ending
      gsap.fromTo('.hl-end-ph', { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.hl-end', start: 'top bottom', end: 'bottom bottom', scrub: true } })

      mm.add('(min-width: 900px)', () => {
        gsap.fromTo('.hl-greet-arch', { yPercent: 10 }, { yPercent: -10, ease: 'none', scrollTrigger: { trigger: '.hl-greet', start: 'top bottom', end: 'bottom top', scrub: true } })
      })
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <div ref={root} className={`invite t-hilol ${open ? 'is-open' : ''}`}>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <linearGradient id="hlGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#8a6328" /><stop offset=".3" stopColor="#f6dc9c" /><stop offset=".55" stopColor="#c8923e" /><stop offset=".8" stopColor="#f3d48a" /><stop offset="1" stopColor="#8a6328" />
          </linearGradient>
        </defs>
      </svg>

      {!open && (
        <div className="hl-gate" ref={gate}>
          <div className="hl-g-scene">
            <div className="hl-g-wall" aria-hidden="true" />
            <p className="hl-g-top">{inv.eventLabel}<i />{hYear || date.year}</p>
            <div className="hl-g-archwrap">
              <span className="hl-g-side l" aria-hidden="true">{hijri}</span>
              <span className="hl-g-side r" aria-hidden="true">{date.full}</span>
              <svg className="hl-g-finial" viewBox="0 0 40 60" aria-hidden="true">
                <path d="M20 58 V30" /><circle cx="20" cy="27" r="3" />
                <path d="M26 6 a12 12 0 1 0 0 18 a9.5 9.5 0 1 1 0 -18Z" className="moon" />
              </svg>
              <Arch ratio={.66} rise={31} className="hl-g-arch">
                <div className="hl-g-sky"><Photo src={g[2]} w={1200} eager alt="Hilol" /></div>
                <span className="hl-g-skyfade" />
              </Arch>
              <span className="hl-g-sill" aria-hidden="true"><i /></span>
              <div className="hl-g-lamp">
                <span className="hl-g-bloom" aria-hidden="true" />
                <Fanus />
              </div>
            </div>
            <div className="hl-g-text">
              <GoldText as="p" className="hl-g-ar" lang="ar" dir="rtl">رمضان كريم</GoldText>
              <p className="hl-g-sub">Ramazon muborak</p>
              <button type="button" className="hl-g-btn" data-open onClick={enter}>
                <span>Dasturxonga marhamat</span>
              </button>
            </div>
          </div>
          <span className="hl-g-flash" aria-hidden="true" />
        </div>
      )}

      <HlMusic music={music} />
      <Grain opacity={.07} />

      <main className="hl-main">
        {/* HERO */}
        <header className="hl-hero">
          <div className="hl-hero-media" aria-hidden="true">
            <Photo src={inv.cover} w={1900} eager className="hl-hero-ph" />
            <div className="hl-hero-bloom"><Photo src={inv.cover} w={700} eager /></div>
          </div>
          <div className="hl-hero-in">
            <p className="hl-hero-k"><span lang="ar" dir="rtl" className="ar">رمضان</span><span>Ramazon {hYear}</span></p>
            <h1 className="hl-hero-title">
              <span className="ln"><span>Iftorlikka</span></span>
              <span className="ln ruq"><span>taklif</span></span>
            </h1>
            <p className="hl-hero-host" key={inv.names.join('|')}>{inv.names.join(' va ')}</p>
            <dl className="hl-hero-dates">
              <div><dt>Hijriy</dt><dd>{hDay || '—'}<small>{hYear}</small></dd></div>
              <div><dt>{date.weekday}</dt><dd>{date.day}-{date.month}<small>{date.year}</small></dd></div>
              <div className="ift"><dt>Iftor</dt><dd>{date.time}<small>shom azoni</small></dd></div>
            </dl>
          </div>
          <svg className="hl-hero-frame" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d={archD(0, 16, .46)} vectorEffect="non-scaling-stroke" />
          </svg>
          <span className="hl-hero-scroll" aria-hidden="true"><i /></span>
        </header>

        {/* GREETING */}
        <section className="hl-greet">
          <div className="hl-greet-text">
            <GoldText as="p" className="hl-ar-l hl-rv" lang="ar" dir="rtl">أهلاً وسهلاً</GoldText>
            <h2 className="hl-h2 hl-mask"><span>{inv.greeting}</span></h2>
            <Orn />
            <ScrubText text={inv.message} className="hl-msg" />
            <p className="hl-sign hl-rv">— {inv.hosts}</p>
          </div>
          <div className="hl-greet-arch" aria-hidden="true">
            <Arch ratio={.62} rise={30}><Photo src={g[1] || inv.cover} w={900} /></Arch>
          </div>
        </section>

        {/* SIGNATURE: lanterns */}
        <section className="hl-lamps" aria-label="Fonuslar">
          <span className="hl-lamps-wash" aria-hidden="true" />
          <div className="hl-lamps-head">
            <p className="hl-kicker">Ramazon kechasi</p>
            <h2 className="hl-h2">Fonuslar <em>birin-ketin</em> yonadi</h2>
            <div className="hl-lamps-caps">
              {LAMPS.slice(0, lampPhotos.length).map((l, i) => (
                <div className="hl-lamp-cap" key={l.t}>
                  <span className="ar" lang="ar" dir="rtl">{l.ar}</span>
                  <b>{l.t}</b>
                  <span className="s">{l.s}</span>
                </div>
              ))}
            </div>
            <span className="hl-lamps-count" aria-hidden="true"><i /></span>
          </div>
          <div className="hl-lamps-row">
            {lampPhotos.map((src, i) => (
              <figure className={`hl-lamp n${i}`} key={i}>
                <Photo src={src} w={700} className="halo" />
                <Arch ratio={i === 0 ? .56 : .7} rise={i === 0 ? 26 : 32}>
                  <Photo src={src} w={900} className="base" />
                  <Photo src={src} w={900} className="lit" alt={LAMPS[i]?.t} />
                  <Photo src={src} w={500} className="bloom" />
                </Arch>
                <figcaption><span>{String(i + 1).padStart(2, '0')}</span></figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* SIGNATURE: Iftorgacha */}
        {inv.features?.countdown !== false && (
          <section className="hl-sun">
            <span className="hl-sun-bg" aria-hidden="true" />
            <p className="hl-kicker hl-rv">{date.day}-{date.month} · {hDay}</p>
            <h2 className="hl-h2 hl-mask"><span>Iftorgacha</span></h2>
            <SunPath iftar={date.time} />
            {left.done ? (
              <p className="hl-sun-done">Iftorlik bo'lib o'tdi. Duolaringiz uchun rahmat!</p>
            ) : (
              <div className="hl-cd" role="timer" aria-label={`${left.d} kun ${left.h} soat ${left.m} daqiqa qoldi`}>
                {[[left.d, 'kun'], [left.h, 'soat'], [left.m, 'daqiqa'], [left.s, 'soniya']].map(([v, l]) => (
                  <div key={l}><b>{String(v).padStart(2, '0')}</b><span>{l}</span></div>
                ))}
              </div>
            )}
            <p className="hl-sun-note hl-rv">Quyosh botishi bilan, xurmo va suv bilan ro'zamizni birga ochamiz.</p>
          </section>
        )}

        {/* COLONNADE */}
        {galleryItems.length > 0 && (
          <section className="hl-gal" aria-label="Suratlar">
            <div className="hl-gal-track">
              <div className="hl-gal-intro">
                <p className="hl-kicker">Kechalar</p>
                <h2 className="hl-h2">Ramazon<br /><em>nurlari</em></h2>
                <p className="hl-gal-hint">Suring <span aria-hidden="true">→</span></p>
              </div>
              {galleryItems.map(([src, t, s], i) => (
                <figure className="hl-gal-item" key={i}>
                  <Arch ratio={.64} rise={30}><Photo src={src} w={900} alt={t} /></Arch>
                  <figcaption><span>{String(i + 1).padStart(2, '0')}</span><b>{t}</b><small>{s}</small></figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* OY TAQVIMI: hijriy sana avtomat, oy fazasi shu kechaga mos */}
        <section className="hl-tt-sec">
          {g[4] && (
            <figure className="hl-tt-ph" aria-hidden="true">
              <Arch ratio={.62} rise={30}><Photo src={g[4]} w={900} /></Arch>
              <figcaption>Choy, xurmo va samovar — iftor dasturxonining boshlanishi</figcaption>
            </figure>
          )}
          <div className="hl-tt">
            <svg className="hl-tt-top" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 30 L0 22 C0 12 34 8 50 0 C66 8 100 12 100 22 L100 30" vectorEffect="non-scaling-stroke" />
            </svg>
            <div className="hl-tt-head">
              <GoldText as="p" className="hl-tt-ar" lang="ar" dir="rtl">التقويم</GoldText>
              <h2 className="hl-h3">Oy taqvimi</h2>
              <p>Shu kechaning osmoni <i /> {hijri}</p>
            </div>
            <MoonCalendar date={date} hijri={hijri} hDay={hDay} />
          </div>
        </section>

        {/* DUA */}
        <section className="hl-dua">
          <div className="hl-dua-media" aria-hidden="true"><Photo src={g[5] || g[4]} w={1800} className="hl-dua-ph" /></div>
          <div className="hl-dua-in">
            <p className="hl-kicker hl-rv">Iftor duosi</p>
            <GoldText as="p" className="hl-dua-ar hl-rv" lang="ar" dir="rtl">اللهم لك صمت وبك آمنت وعليك توكلت وعلى رزقك أفطرت</GoldText>
            <p className="hl-dua-tr">
              <span className="ln"><span>Allohumma laka sumtu</span></span>
              <span className="ln"><span>va bika amantu</span></span>
              <span className="ln"><span>va 'alayka tavakkaltu</span></span>
              <span className="ln"><span>va 'ala rizqika aftartu</span></span>
            </p>
            <Orn />
            <p className="hl-dua-mean hl-rv">Allohim, Sen uchun ro'za tutdim, Senga iymon keltirdim, Senga tavakkal qildim va bergan rizqing bilan iftor qildim.</p>
          </div>
        </section>

        {/* VENUE */}
        <section className="hl-venue">
          <div className="hl-venue-text">
            <p className="hl-kicker hl-rv">Manzil</p>
            <h2 className="hl-h2 hl-mask"><span>{inv.venue.name}</span></h2>
            <p className="hl-venue-addr hl-rv">{inv.venue.address}</p>
            <div className="hl-venue-when hl-rv">
              <span><b>{date.day}-{date.month}</b>{date.weekday}</span>
              <span><b>{date.time}</b>iftor vaqti</span>
            </div>
            <CalendarButton inv={inv} className="hl-cal hl-rv" />
          </div>
          <MapCard inv={inv} className="hl-map" />
        </section>

        {/* RSVP */}
        {inv.features?.rsvp !== false && (
          <section className="hl-rsvp">
            <div className="hl-rsvp-head">
              <p className="hl-kicker hl-rv">Javobingiz</p>
              <h2 className="hl-h2 hl-mask"><span>Dasturxonimizga</span><span><em>kelasizmi?</em></span></h2>
              <p className="hl-rsvp-sub hl-rv">Joy va taomni tayyorlashimiz uchun javobingizni oldindan bildiring.</p>
            </div>
            <Rsvp inv={inv} confettiColors={['#e8b45a', '#f2e8d5', '#c98a2e', '#3f8a72']} className="hl-rsvp-form" />
          </section>
        )}

        {/* WISHES */}
        {inv.features?.wishes !== false && (
          <section className="hl-wish">
            <div className="hl-wish-head">
              <GoldText as="p" className="hl-ar-l hl-rv" lang="ar" dir="rtl">دعاء</GoldText>
              <h2 className="hl-h2 hl-mask"><span>Duolar</span></h2>
              <p className="hl-rsvp-sub hl-rv">Mezbonlarga duo va tilaklaringizni qoldiring.</p>
            </div>
            <WishStack inv={inv} initial={inv.demo ? SAMPLE_WISHES : []} className="hl-wishes" />
          </section>
        )}

        {/* ENDING */}
        <section className="hl-end">
          <div className="hl-end-media" aria-hidden="true"><Photo src={g[3] || inv.cover} w={1900} className="hl-end-ph" /></div>
          <div className="hl-end-in">
            <GoldText as="p" className="hl-end-ar" lang="ar" dir="rtl">تقبل الله صيامكم</GoldText>
            <p className="hl-end-t hl-mask"><span>Alloh ro'zalaringizni</span><span>qabul qilsin</span></p>
            <Orn />
            <p className="hl-end-sign hl-rv">Hurmat bilan,<b>{inv.hosts}</b></p>
          </div>
        </section>

        <InviteCredit inv={inv} className="hl-credit" />
      </main>
    </div>
  )
}
