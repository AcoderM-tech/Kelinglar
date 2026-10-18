import { useEffect, useRef, useState } from 'react'
import './shahzoda.css'
import { formatDate, toInstant } from '../lib/date.js'
import { PHOTOS, SAMPLE_WISHES } from '../data/invitations.js'
import {
  CalendarButton, GoldText, InviteCredit, MapCard, Photo, Rsvp, ScrubText, WishStack,
  gfonts, gsap, img, reduceMotion, useFonts, useGateState, useIso, useMusic, useSmoothScroll,
} from '../components/fx.jsx'

/*
  SHAHZODA — Sunnat to'y. "Shohona meros".
  Darvoza: gumbaz naqshi kaleydoskop bo'lib aylanadi, ustida oltin girih yulduzi chiziladi.
  Bosilganda ikki saroy eshigi (damask + oltin hoshiya) 3D ochiladi.
  Imzo: gumbaz shifti skroll bilan aylanadi + saroy suratlari bo'ylab gorizontal sayr.
*/

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV']
const roman = (n) => ROMAN[n] || String(n)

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

/* 8 qirrali yulduz (rub el hizb) yo'li */
const star8 = (cx, cy, R, r = R * .72) => {
  let d = ''
  for (let i = 0; i < 16; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 8, rr = i % 2 ? r : R
    d += `${i ? 'L' : 'M'}${(cx + rr * Math.cos(a)).toFixed(2)} ${(cy + rr * Math.sin(a)).toFixed(2)}`
  }
  return d + 'Z'
}

const SEAL = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path d='${star8(50, 50, 49, 41)}'/></svg>`)}")`

const GoldDefs = ({ id }) => (
  <defs>
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#8a6a2a" /><stop offset=".28" stopColor="#f3dc9a" /><stop offset=".5" stopColor="#b8913f" />
      <stop offset=".72" stopColor="#f6e7b8" /><stop offset="1" stopColor="#8a6a2a" />
    </linearGradient>
  </defs>
)

/* ---------- gate pieces ---------- */
function Kaleidoscope({ src }) {
  return (
    <div className="sz-kal" aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="sz-kal-w" style={{ transform: `rotate(${i * 45}deg) scaleX(${i % 2 ? -1 : 1})` }}>
          <div className="sz-kal-spin"><Photo src={src} w={900} eager className="sz-kal-img" /></div>
        </div>
      ))}
      <div className="sz-kal-shade" />
    </div>
  )
}

function GirihFrame() {
  const sqA = 'M0 -94 L94 0 L0 94 L-94 0Z'
  const sqB = 'M66.5 -66.5 L66.5 66.5 L-66.5 66.5 L-66.5 -66.5Z'
  const sqA2 = 'M0 -84 L84 0 L0 84 L-84 0Z'
  const sqB2 = 'M59.4 -59.4 L59.4 59.4 L-59.4 59.4 L-59.4 -59.4Z'
  return (
    <svg viewBox="-100 -100 200 200" className="sz-girih" aria-hidden="true">
      <GoldDefs id="szGg" />
      <path d={`${star8(0, 0, 94, 72)} M57 0 A57 57 0 1 0 -57 0 A57 57 0 1 0 57 0Z`} fillRule="evenodd" className="sz-plaque" />
      <g fill="none" stroke="url(#szGg)">
        <circle r="98" className="sz-draw" strokeWidth=".5" />
        <path d={star8(0, 0, 94, 72)} className="sz-draw" strokeWidth="2" />
        <path d={sqA} className="sz-draw" strokeWidth="1.3" />
        <path d={sqB} className="sz-draw" strokeWidth="1.3" />
        <path d={sqA2} className="sz-draw" strokeWidth=".6" />
        <path d={sqB2} className="sz-draw" strokeWidth=".6" />
        <circle r="56" className="sz-draw" strokeWidth="1.4" />
        <circle r="52.5" className="sz-draw" strokeWidth=".5" />
      </g>
      {Array.from({ length: 8 }, (_, i) => {
        const a = -Math.PI / 2 + i * Math.PI / 4
        return <circle key={i} className="sz-tip" cx={Math.cos(a) * 94} cy={Math.sin(a) * 94} r="1.8" fill="url(#szGg)" />
      })}
    </svg>
  )
}

function Door({ side, src }) {
  return (
    <div className={`sz-door ${side}`}>
      <div className="sz-door-face">
        <Photo src={src} w={1200} eager className="sz-door-img" />
        <div className="sz-door-shade" />
        <svg className="sz-door-panel" viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true">
          <path d="M14 192 L14 62 C14 38 34 22 50 8 C66 22 86 38 86 62 L86 192Z" vectorEffect="non-scaling-stroke" />
          <path d="M20 186 L20 64 C20 44 37 30 50 18 C63 30 80 44 80 64 L80 186Z" vectorEffect="non-scaling-stroke" className="thin" />
        </svg>
        <span className="sz-door-trim" />
        <span className="sz-door-ring" aria-hidden="true" />
      </div>
    </div>
  )
}

/* ---------- mihrab frame (500×700) ---------- */
const arch = (o) => `M${40 - o} ${668 + o} L${40 - o} 312 C${40 - o} ${180 - o * .7} ${174 - o * .6} ${108 - o} 250 ${60 - o * 1.18} C${326 + o * .6} ${108 - o} ${460 + o} ${180 - o * .7} ${460 + o} 312 L${460 + o} ${668 + o}Z`
function Mihrab({ src, foil }) {
  return (
    <figure className="sz-mihrab">
      <div className="sz-mihrab-photo"><div className="sz-mihrab-rv"><Photo src={src} w={1400} eager alt="Oq ot dalada" /></div></div>
      <svg viewBox="0 0 500 700" className="sz-mihrab-frame" aria-hidden="true">
        <GoldDefs id="szGm" />
        <defs>
          <pattern id="szFoilM" patternUnits="userSpaceOnUse" width="500" height="700">
            <rect width="500" height="700" fill="url(#szGm)" />
            <image href={img(foil, 900)} width="500" height="700" preserveAspectRatio="xMidYMid slice" style={{ mixBlendMode: 'overlay' }} opacity=".9" />
          </pattern>
        </defs>
        <path className="sz-band" fillRule="evenodd" d="M6 6H494V694H6Z M18 18H482V682H18Z" fill="url(#szFoilM)" />
        <path className="sz-line sz-draw" d="M26 26H474V674H26Z" />
        <path className="sz-band" fillRule="evenodd" d={`${arch(16)} ${arch(5)}`} fill="url(#szFoilM)" />
        <path className="sz-line sz-draw" d={arch(24)} />
        <path className="sz-star" d={star8(84, 82, 24)} fill="url(#szFoilM)" />
        <path className="sz-star" d={star8(416, 82, 24)} fill="url(#szFoilM)" />
        <path className="sz-line sz-draw" d={star8(84, 82, 33, 26)} />
        <path className="sz-line sz-draw" d={star8(416, 82, 33, 26)} />
        <circle cx="250" cy="34" r="4" fill="url(#szFoilM)" />
      </svg>
    </figure>
  )
}

function Rule({ className = '' }) {
  return (
    <svg viewBox="0 0 260 30" className={`sz-rule ${className}`} aria-hidden="true">
      <GoldDefs id={`szGr${className}`} />
      <g stroke={`url(#szGr${className})`} fill="none" strokeWidth="1">
        <path d="M0 15H100M160 15H260" />
        <path d="M20 11H96M164 11H240" strokeWidth=".5" />
        <path d={star8(130, 15, 13)} />
        <path d={star8(130, 15, 7, 5)} fill={`url(#szGr${className})`} />
      </g>
    </svg>
  )
}

function GoldCountdown({ datetime }) {
  const t = useCountdown(datetime)
  if (t.done) return <p className="sz-cd-done">To'y bo'lib o'tdi. Tashrifingiz uchun rahmat!</p>
  const units = [[t.d, 'kun'], [t.h, 'soat'], [t.m, 'daqiqa'], [t.s, 'soniya']]
  return (
    <div className="sz-cd" role="timer" aria-label={`${t.d} kun ${t.h} soat ${t.m} daqiqa qoldi`}>
      {units.map(([v, l], i) => (
        <div className="sz-cd-u" key={l}>
          {i > 0 && <svg viewBox="-10 -10 20 20" className="sz-cd-sep" aria-hidden="true"><path d={star8(0, 0, 9, 6.5)} /></svg>}
          <GoldText className="sz-cd-n">{String(v).padStart(2, '0')}</GoldText>
          <span>{l}</span>
        </div>
      ))}
    </div>
  )
}

function MusicMedal({ music }) {
  if (!music.has) return null
  return (
    <button type="button" className={`sz-music ${music.playing ? 'on' : ''}`} onClick={music.toggle}
      aria-label={music.playing ? "Musiqani to'xtatish" : 'Musiqani yoqish'}>
      <svg viewBox="-30 -30 60 60" aria-hidden="true">
        <GoldDefs id="szGmu" />
        <g className="sz-music-star" fill="none" stroke="url(#szGmu)" strokeWidth="1.4"><path d={star8(0, 0, 25, 19)} /><circle r="14" strokeWidth=".8" /></g>
        <g className="sz-music-note" fill="url(#szGmu)"><path d="M-2 -8 L6 -10 L6 4.5 A3.2 2.6 0 1 1 3.6 2 L3.6 -6.6 L0.4 -5.9 L0.4 6.5 A3.2 2.6 0 1 1 -2 4Z" /></g>
      </svg>
    </button>
  )
}

/* ================================================================== */
export default function Shahzoda({ inv, preview = false, embed = false }) {
  useFonts(gfonts('Cinzel:wght@400;500;600;700', 'Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500'))
  const root = useRef(null)
  const gate = useRef(null)
  const [open, setOpen] = useGateState(preview)
  const [opening, setOpening] = useState(false)
  const music = useMusic(inv.music, embed)
  useSmoothScroll(open && !embed)

  const f = formatDate(inv.datetime)
  const g = inv.gallery || []
  const name = (inv.names || [''])[0]
  const nameKey = (inv.names || []).join('|')
  const feat = inv.features || {}
  const mono = (name[0] || 'S').toUpperCase()

  const palace = [
    { src: g[4], t: 'Saroy zali', c: "Bazm shu yerda, billur qandillar ostida boshlanadi" },
    { src: g[1], t: 'Yulduzli shift', c: "Har bir yulduz — shahzodamizga atalgan bir duo" },
    { src: g[3], t: 'Moviy gumbaz', c: "Ota-bobolardan qolgan naqshlar, avloddan avlodga" },
  ].filter(p => p.src)

  /* ---------- gate idle: draw the girih ---------- */
  useIso(() => {
    const el = gate.current
    if (!el || open || reduceMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('.sz-girih .sz-draw', { drawSVG: 0, duration: 2.4, stagger: .12, ease: 'power2.inOut', delay: .3 })
      gsap.from('.sz-girih .sz-tip', { scale: 0, transformOrigin: '50% 50%', duration: .6, stagger: .05, ease: 'back.out(3)', delay: 1.6 })
      gsap.from('.sz-kal', { scale: .6, opacity: 0, duration: 1.8, ease: 'power3.out', delay: .1 })
      gsap.from('.sz-mono', { scale: .4, opacity: 0, duration: 1.2, ease: 'back.out(1.8)', delay: 1.4 })
      gsap.from('.sz-gate-ui .sz-in', { y: 20, opacity: 0, duration: 1, stagger: .1, ease: 'power3.out', delay: 1.2 })
    }, el)
    return () => ctx.revert()
  }, [])

  const openDoors = () => {
    if (opening) return
    setOpening(true)
    music.play()
    const el = gate.current
    if (!el || reduceMotion()) { setOpen(true); return }
    const q = gsap.utils.selector(el)
    gsap.timeline({ onComplete: () => setOpen(true) })
      .to(q('.sz-gate-ui .sz-in'), { y: -16, opacity: 0, duration: .5, stagger: .04, ease: 'power2.in' }, 0)
      .to(q('.sz-girih'), { rotate: 45, duration: 1.1, ease: 'power2.inOut' }, 0)
      .to(q('.sz-mono'), { scale: 1.25, duration: .35, ease: 'power2.out' }, 0)
      .to(q('.sz-medal'), { scale: 1.6, opacity: 0, duration: .9, ease: 'power2.in' }, .35)
      .to(q('.sz-gate-light'), { opacity: 1, duration: .6 }, .7)
      .to(q('.sz-door.l'), { rotationY: -100, duration: 2, ease: 'power3.inOut' }, .8)
      .to(q('.sz-door.r'), { rotationY: 100, duration: 2, ease: 'power3.inOut' }, .8)
      .to(q('.sz-door-shade'), { opacity: 1, duration: 1.6 }, 1)
      .fromTo(root.current.querySelector('.sz-hero-in'), { scale: 1.08, opacity: .4 }, { scale: 1, opacity: 1, duration: 2.2, ease: 'power3.out' }, 1)
      .to(q('.sz-gate-light'), { opacity: 0, duration: .9 }, 2.1)
      .to(el, { opacity: 0, duration: .5 }, 2.6)
  }

  /* ---------- hero intro: plays while the doors swing open ---------- */
  useIso(() => {
    const el = root.current
    if (!el || !(opening || preview) || reduceMotion()) return
    const q = gsap.utils.selector(el)
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: preview ? .2 : .9 })
      tl.from(q('.sz-mihrab-frame .sz-draw'), { drawSVG: 0, duration: 1.8, stagger: .1, ease: 'power2.inOut' }, 0)
        .from(q('.sz-mihrab-frame .sz-band, .sz-mihrab-frame .sz-star'), { opacity: 0, duration: 1.4, stagger: .1 }, .2)
        .from(q('.sz-mihrab-rv'), { clipPath: 'inset(100% 0 0 0)', duration: 1.6, ease: 'power3.inOut' }, .3)
        .fromTo(q('.sz-name'), { clipPath: 'inset(0 50% 0 50%)', letterSpacing: '.4em' }, { clipPath: 'inset(0 0% 0 0%)', letterSpacing: '.06em', duration: 1.8, ease: 'power3.out' }, .6)
        .from(q('.sz-hero-copy .sz-in'), { y: 24, opacity: 0, duration: 1, stagger: .1, ease: 'power3.out' }, .5)
    }, el)
    return () => ctx.revert()
  }, [opening, nameKey])

  /* ---------- scroll choreography ---------- */
  useIso(() => {
    const el = root.current
    if (!el || !open || reduceMotion()) return
    const q = gsap.utils.selector(el)
    const ctx = gsap.context(() => {
      gsap.to(q('.sz-mihrab-photo .fx-photo'), { yPercent: 8, scale: 1.1, ease: 'none', scrollTrigger: { trigger: q('.sz-hero')[0], start: 'top top', end: 'bottom top', scrub: true } })

      // dome: ceiling rotates with scroll
      const dome = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: q('.sz-dome')[0], start: 'top top', end: 'bottom bottom', scrub: .8 } })
      dome.fromTo(q('.sz-dome-rot'), { rotate: -30, scale: 1.35 }, { rotate: 75, scale: 1, duration: 1 }, 0)
        .fromTo(q('.sz-dome-star .sz-draw'), { drawSVG: '0%' }, { drawSVG: '100%', duration: .22, stagger: .02 }, 0)
        .from(q('.sz-dome-a > *'), { y: 50, opacity: 0, duration: .15, stagger: .04 }, .1)
        .to(q('.sz-dome-a'), { y: -60, opacity: 0, duration: .12 }, .45)
        .from(q('.sz-dome-b > *'), { y: 50, opacity: 0, duration: .15, stagger: .04 }, .55)
        .to({}, { duration: .1 })

      // pinned horizontal palace walk
      const track = q('.sz-track')[0]
      if (track) {
        const dist = () => Math.max(0, track.scrollWidth - innerWidth)
        const walk = gsap.to(track, {
          x: () => -dist(), ease: 'none',
          scrollTrigger: { trigger: q('.sz-palace')[0], start: 'top top', end: () => '+=' + dist(), pin: true, scrub: .6, invalidateOnRefresh: true, anticipatePin: 1 },
        })
        q('.sz-pan-img .fx-photo').forEach((n) => {
          gsap.fromTo(n, { xPercent: -8 }, { xPercent: 8, ease: 'none', scrollTrigger: { trigger: n.closest('.sz-pan'), containerAnimation: walk, start: 'left right', end: 'right left', scrub: true } })
        })
        q('.sz-pan-cap').forEach((n) => {
          gsap.from(n.children, { y: 30, opacity: 0, stagger: .08, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: n, containerAnimation: walk, start: 'left 80%', toggleActions: 'play none none reverse' } })
        })
      }

      // royal decree unrolls
      const paper = q('.sz-paper')[0]
      if (paper) {
        const un = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: q('.sz-scroll')[0], start: 'top 62%', end: 'bottom 88%', scrub: .5, invalidateOnRefresh: true } })
        un.fromTo(paper, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1 }, 0)
          .fromTo(q('.sz-rod.bot'), { y: () => -paper.offsetHeight }, { y: 0, duration: 1 }, 0)
          .fromTo(q('.sz-rod.bot .sz-rod-turn'), { backgroundPositionX: '0px' }, { backgroundPositionX: '-600px', duration: 1 }, 0)
        gsap.from(q('.sz-seal'), { scale: 2.2, rotate: -60, opacity: 0, duration: .9, ease: 'back.out(1.4)', scrollTrigger: { trigger: q('.sz-seal')[0], start: 'top 82%', once: true } })
      }

      // countdown & sections
      q('.sz-rv').forEach((n) => gsap.from(n, { y: 46, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: n, start: 'top 88%', once: true } }))
      q('.sz-rule').forEach((n) => gsap.from(n.querySelectorAll('path'), { drawSVG: 0, duration: 1.6, ease: 'power2.inOut', scrollTrigger: { trigger: n, start: 'top 90%', once: true } }))
      gsap.from(q('.sz-cd-u'), { y: 40, opacity: 0, duration: 1, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: q('.sz-vaqt')[0], start: 'top 60%', once: true } })
      q('[data-sz-par]').forEach((n) => {
        const s = parseFloat(n.dataset.szPar)
        gsap.fromTo(n, { yPercent: -s }, { yPercent: s, ease: 'none', scrollTrigger: { trigger: n.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } })
      })
      gsap.from(q('.sz-end-copy > *'), { y: 40, opacity: 0, duration: 1.2, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: q('.sz-end')[0], start: 'top 55%', once: true } })
    }, el)
    return () => ctx.revert()
  }, [open, nameKey])

  return (
    <div ref={root} className={`invite t-shahzoda ${open ? 'is-open' : ''}`} style={{ '--sz-foil': `url(${img(PHOTOS.goldFoil, 800)})` }}>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <clipPath id="szArchClip" clipPathUnits="objectBoundingBox">
            <path d="M0 1 L0 .414 C0 .197 .319 .079 .5 0 C.681 .079 1 .197 1 .414 L1 1Z" />
          </clipPath>
        </defs>
      </svg>

      {/* ============ GATE: palace doors ============ */}
      {!open && (
        <div ref={gate} className="sz-gate" role="dialog" aria-label="Taklifnoma">
          <div className="sz-gate-light" aria-hidden="true" />
          <div className="sz-doors">
            <Door side="l" src={g[6]} />
            <Door side="r" src={g[6]} />
          </div>
          <div className="sz-gate-ui">
            <p className="sz-gate-eye sz-in">{inv.hosts}</p>
            <div className="sz-medal">
              <Kaleidoscope src={g[3]} />
              <GirihFrame />
              <div className="sz-mono"><GoldText>{mono}</GoldText></div>
            </div>
            <div className="sz-gate-foot">
              <p className="sz-gate-kind sz-in">{inv.eventLabel}</p>
              <p className="sz-gate-date sz-in">{f.dd} · {f.mm} · {f.year}</p>
              <button type="button" data-open className="sz-gate-btn sz-in" onClick={openDoors} disabled={opening}>
                <span>Darvozani ochish</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="sz-main" aria-hidden={!open}>
        {/* ============ HERO ============ */}
        <section className="sz-hero">
          <div className="sz-hero-bg" aria-hidden="true"><Photo src={g[5]} w={1600} /></div>
          <div className="sz-hero-in">
            <Mihrab src={inv.cover} foil={PHOTOS.goldFoil} />
            <div className="sz-hero-copy">
              <p className="sz-eye sz-in">{inv.hosts} taklif qiladi</p>
              <p className="sz-lead sz-in">Shahzodamizning sunnat to'yi</p>
              <h1 key={nameKey} className="sz-name"><GoldText>{name}</GoldText></h1>
              <Rule className="h sz-in" />
              <div className="sz-hero-date sz-in">
                <span>{f.dd}</span><i /><span>{f.month}</span><i /><span>{f.year}</span>
              </div>
              <p className="sz-hero-when sz-in">{f.weekday}, soat {f.time}</p>
            </div>
          </div>
        </section>

        {/* ============ GREETING ============ */}
        <section className="sz-salom">
          <div className="sz-col">
            <p className="sz-eye gold sz-rv">{inv.greeting}</p>
            <Rule className="s" />
            <ScrubText text={inv.message} className="sz-msg" />
            <p className="sz-sign sz-rv">— {inv.hosts}</p>
          </div>
        </section>

        {/* ============ DOME (signature): ceiling turns with scroll ============ */}
        <section className="sz-dome">
          <div className="sz-dome-stage">
            <div className="sz-dome-rot" aria-hidden="true"><Photo src={g[2]} w={1800} alt="" /></div>
            <div className="sz-dome-shade" aria-hidden="true" />
            <svg viewBox="-100 -100 200 200" className="sz-dome-star" aria-hidden="true">
              <GoldDefs id="szGd" />
              <g fill="none" stroke="url(#szGd)">
                <path className="sz-draw" d="M0 -94 L94 0 L0 94 L-94 0Z" strokeWidth=".45" />
                <path className="sz-draw" d="M66.5 -66.5 L66.5 66.5 L-66.5 66.5 L-66.5 -66.5Z" strokeWidth=".45" />
                <circle className="sz-draw" r="62" strokeWidth=".3" />
              </g>
            </svg>
            <div className="sz-dome-a">
              <GoldText className="sz-age">{mono}</GoldText>
              <p className="sz-age-cap">Kichkina shahzodamiz</p>
              <p className="sz-dome-sub">ulg'ayib, ota-bobolari yo'lidan yurmoqda</p>
            </div>
            <div className="sz-dome-b">
              <p className="sz-eye gold">Duo</p>
              <blockquote className="sz-duo">Ilohim, umri uzoq, yo'li ochiq, baxti butun bo'lsin.</blockquote>
              <p className="sz-omin">Omin</p>
            </div>
          </div>
        </section>

        {/* ============ PALACE: pinned horizontal walk ============ */}
        {palace.length > 0 && (
          <section className="sz-palace">
            <div className="sz-track">
              <div className="sz-pan intro">
                <p className="sz-eye gold">Saroy bo'ylab</p>
                <h2 className="sz-h2">Shohona<br />kun</h2>
                <p className="sz-intro-t">Kichkina shahzodamizning katta bayrami bo'ladigan saroy bilan tanishing.</p>
                <span className="sz-swipe" aria-hidden="true">Suring <i /></span>
              </div>
              {palace.map((p, i) => (
                <figure key={i} className="sz-pan">
                  <div className="sz-pan-img"><Photo src={p.src} w={1200} alt={p.t} /></div>
                  <svg className="sz-pan-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M-3 103 L-3 41 C-3 18 30 6 50 -3.5 C70 6 103 18 103 41 L103 103" vectorEffect="non-scaling-stroke" />
                  </svg>
                  <figcaption className="sz-pan-cap">
                    <span className="sz-num">{roman(i + 1)}</span>
                    <b>{p.t}</b>
                    <em>{p.c}</em>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* ============ FARMON: fixed royal proclamation unrolls ============ */}
        <section className="sz-farmon" style={{ '--damask': `url(${img(g[6], 1400)})` }}>
          <div className="sz-scroll">
            <div className="sz-rod top" style={{ '--foil': `url(${img(PHOTOS.goldFoil, 900)})` }}><span className="sz-rod-turn" /></div>
            <div className="sz-paper" style={{ '--parch': `url(${img(PHOTOS.parchment, 1200)})` }}>
              <div className="sz-paper-in">
                <svg viewBox="-20 -20 40 40" className="sz-emblem" aria-hidden="true"><path d={star8(0, 0, 18, 13)} /><path d={star8(0, 0, 9, 6.5)} className="in" /></svg>
                <p className="sz-decree-k">{inv.hosts ? `${inv.hosts} nomidan` : 'Mezbon xonadon nomidan'}</p>
                <h2 className="sz-decree-t">Shohona farmon</h2>
                <p className="sz-decree-p">Barcha aziz mehmonlarimizga ma'lum qilinsinki, shahzodamiz {name}ning sunnat to'yi munosabati bilan quyidagilar amr etiladi:</p>
                <ol className="sz-decree-list">
                  {[
                    [`${f.day}-${f.month}, ${f.weekday}`, `Soat ${f.time} da saroy darvozalari mehmonlar uchun ochilsin.`],
                    ['Karnay-surnay', "Shahzodamiz oq otga mindirilib, karnay-surnay sadolari ostida kutib olinsin."],
                    ['Ziyofat', "Dasturxon to'kin, suhbat shirin, qo'shiq va raqs bardavom bo'lsin."],
                    ['Duo', "Har bir mehmon shahzodaga eng ezgu duolarini aytib, bu kunni xotirasiga muhrlasin."],
                  ].map(([k, t], i) => (
                    <li key={i}>
                      <span className="sz-dl-n">{roman(i + 1)}</span>
                      <div><b>{k}</b><small>{t}</small></div>
                    </li>
                  ))}
                </ol>
                <p className="sz-decree-p end">Ushbu farmon {inv.venue?.name} saroyida ijro etilsin.</p>
                <div className="sz-decree-sign">
                  <span>{inv.hosts}</span>
                  <div className="sz-seal" style={{ '--foil': `url(${img(PHOTOS.goldFoil, 600)})` }}>
                    <span className="sz-seal-face" style={{ WebkitMaskImage: SEAL, maskImage: SEAL }} />
                    <b>{mono}</b>
                  </div>
                </div>
              </div>
            </div>
            <div className="sz-rod bot" style={{ '--foil': `url(${img(PHOTOS.goldFoil, 900)})` }}><span className="sz-rod-turn" /></div>
          </div>
        </section>

        {/* ============ COUNTDOWN ============ */}
        <section className="sz-vaqt">
          <div className="sz-vaqt-bg" aria-hidden="true"><Photo src={g[5]} w={1600} data-sz-par="6" /></div>
          <div className="sz-col wide">
            <p className="sz-eye gold sz-rv">Bazmgacha</p>
            <h2 className="sz-h2 sz-rv">{f.day}-{f.month}</h2>
            <p className="sz-vaqt-when sz-rv">{f.weekday} · soat {f.time} · {f.year}</p>
            {feat.countdown !== false && <GoldCountdown datetime={inv.datetime} />}
            <div className="sz-rv"><CalendarButton inv={inv} className="sz-cal" /></div>
          </div>
        </section>

        {/* ============ VENUE ============ */}
        <section className="sz-manzil">
          <div className="sz-manzil-grid">
            <div className="sz-manzil-head sz-rv">
              <p className="sz-eye gold">Saroy manzili</p>
              <h2 className="sz-h2">{inv.venue?.name}</h2>
              <p className="sz-manzil-addr">{inv.venue?.address}</p>
              <Rule className="v" />
            </div>
            <div className="sz-rv sz-mapwrap"><MapCard inv={inv} /></div>
          </div>
        </section>

        {/* ============ RSVP ============ */}
        {feat.rsvp !== false && (
          <section className="sz-rsvp">
            <div className="sz-form">
              <div className="sz-form-head sz-rv">
                <p className="sz-eye gold">Javobingiz</p>
                <h2 className="sz-h2">Tashrifingizni<br />tasdiqlang</h2>
                <p className="sz-form-t">Saroyda sizga munosib joy hozirlashimiz uchun javobingizni bildiring.</p>
              </div>
              <div className="sz-rv"><Rsvp inv={inv} confettiColors={['#c9a24b', '#f3dc9a', '#f3ead2', '#1b3a7a']} confettiShapes={['star', 'circle']} /></div>
            </div>
          </section>
        )}

        {/* ============ WISHES ============ */}
        {feat.wishes !== false && (
          <section className="sz-tilak">
            <div className="sz-form">
              <div className="sz-form-head sz-rv">
                <p className="sz-eye gold">Duolar</p>
                <h2 className="sz-h2">Shahzodaga<br />tilaklar</h2>
                <p className="sz-form-t">{name}ga aytadigan eng iliq so'zlaringizni qoldiring — u ularni katta bo'lganda o'qiydi.</p>
              </div>
              <div className="sz-rv"><WishStack inv={inv} initial={inv.demo ? SAMPLE_WISHES : []} /></div>
            </div>
          </section>
        )}

        {/* ============ ENDING ============ */}
        <section className="sz-end">
          <Photo src={g[0]} w={1800} alt="Oq ot" className="sz-end-img" data-sz-par="6" />
          <div className="sz-end-shade" aria-hidden="true" />
          <div className="sz-end-copy">
            <Rule className="e" />
            <p className="sz-eye gold">{f.dd}.{f.mm}.{f.year}</p>
            <h2 className="sz-end-t">Sizni saroyimizda<br />kutamiz</h2>
            <GoldText as="p" className="sz-end-name">{name}</GoldText>
            <p className="sz-end-h">{inv.hosts}</p>
          </div>
        </section>
        <InviteCredit inv={inv} className="sz-credit" />
      </main>

      {open && <MusicMedal music={music} />}
      <div className="sz-grain" aria-hidden="true" />
    </div>
  )
}
