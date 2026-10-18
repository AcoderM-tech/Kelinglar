import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import Lenis from 'lenis'
import confetti from 'canvas-confetti'
import { downloadIcs, googleCalendarUrl, mapLinks, toInstant } from '../lib/date.js'
import { musicOf } from '../data/music.js'
import { PHOTOS } from '../data/invitations.js'

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin)
export { gsap, ScrollTrigger, SplitText }

export const reduceMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
/** Yengil rejim (main.jsx belgilaydi): kuchsiz telefonlarda og'ir effektlarni o'chirish uchun. */
export const isLite = () => typeof document !== 'undefined' && document.documentElement.classList.contains('lite')
/** Canvas uchun piksel zichligi: yengil rejimda 1, aks holda ko'pi bilan 2. */
export const dprCap = () => Math.min(isLite() ? 1 : 2, (typeof devicePixelRatio !== 'undefined' && devicePixelRatio) || 1)
// manzil qatori yashirinib-chiqqanda (Android) ScrollTrigger hammasini qayta hisoblamasin
ScrollTrigger.config({ ignoreMobileResize: true })
export const useIso = typeof window !== 'undefined' ? useLayoutEffect : useEffect

/* ------------------------------------------------------------------ */
/* smooth scroll                                                       */
/* ------------------------------------------------------------------ */
export function useSmoothScroll(enabled = true) {
  useEffect(() => {
    // sensorli ekranda Lenis foyda bermaydi (barmoq skrolli tabiiy), faqat ortiqcha kadr sarflaydi
    if (!enabled || reduceMotion() || matchMedia('(pointer: coarse)').matches) return
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true })
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (t) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => { gsap.ticker.remove(tick); lenis.destroy() }
  }, [enabled])
}

/* ------------------------------------------------------------------ */
/* storage                                                             */
/* ------------------------------------------------------------------ */
export function useStored(key, initial) {
  const [v, setV] = useState(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : initial } catch { return initial }
  })
  const set = (next) => {
    setV(next)
    try { next == null ? localStorage.removeItem(key) : localStorage.setItem(key, JSON.stringify(next)) } catch { /* private */ }
  }
  return [v, set]
}

/* ------------------------------------------------------------------ */
/* music: spinning vinyl                                               */
/* ------------------------------------------------------------------ */
/** music: katalog kaliti ("wedding-canon") yoki "/music/x.mp3". off=true bo'lsa (iframe namunalar) yuklanmaydi. */
export function useMusic(music, off = false) {
  const audio = useRef(null)
  const [playing, setPlaying] = useState(false)
  const src = off ? null : musicOf(music).src
  useEffect(() => {
    if (!src) return
    const a = new Audio(src); a.loop = true; a.preload = 'auto'; audio.current = a
    const on = () => setPlaying(true), off = () => setPlaying(false)
    a.addEventListener('play', on); a.addEventListener('pause', off)
    return () => { a.pause(); a.removeEventListener('play', on); a.removeEventListener('pause', off) }
  }, [src])
  return {
    has: !!src, playing,
    play: () => audio.current?.play().catch(() => {}),
    toggle: () => { const a = audio.current; if (a) a.paused ? a.play().catch(() => {}) : a.pause() },
  }
}

export function Vinyl({ music, label }) {
  if (!music.has) return null
  return (
    <button type="button" className={`fx-vinyl ${music.playing ? 'spin' : ''}`} onClick={music.toggle}
      aria-label={music.playing ? "Musiqani to'xtatish" : 'Musiqani yoqish'}>
      <span className="fx-vinyl-disc"><span className="fx-vinyl-label">{label}</span></span>
      <span className="fx-vinyl-arm" aria-hidden="true" />
    </button>
  )
}

/* ------------------------------------------------------------------ */
/* odometer: digits roll into place when visible                       */
/* ------------------------------------------------------------------ */
/** Odometr ustunlarini aylantiradigan tween (tashqaridan boshqarish uchun). */
export function rollOdometer(el, vars = {}) {
  const tl = gsap.timeline(vars)
  el.querySelectorAll('.fx-odo-col').forEach((col, i) => {
    const d = Number(col.dataset.d)
    tl.fromTo(col, { yPercent: 0 }, { yPercent: -(d + 10) * (100 / 21), duration: 1.4 + i * .25, ease: 'power3.out' }, i * .08)
  })
  return tl
}

export function Odometer({ value, className = '', delay = 0, manual = false }) {
  const ref = useRef(null)
  const chars = String(value).split('')
  useIso(() => {
    const el = ref.current
    if (!el || manual) return
    if (reduceMotion()) { rollOdometer(el).progress(1); return }
    const cols = el.querySelectorAll('.fx-odo-col')
    const ctx = gsap.context(() => {
      cols.forEach((col, i) => {
        const d = Number(col.dataset.d)
        gsap.fromTo(col, { yPercent: 0 }, {
          yPercent: -(d + 10) * (100 / 21), duration: 1.6 + i * .25, delay: delay + i * .08, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        })
      })
    }, el)
    return () => ctx.revert()
  }, [value])
  return (
    <span ref={ref} className={`fx-odo ${className}`} aria-label={String(value)}>
      {chars.map((c, i) => /\d/.test(c) ? (
        <span key={i} className="fx-odo-cell" aria-hidden="true">
          <span className="fx-odo-col" data-d={c}>
            {Array.from({ length: 21 }, (_, k) => <span key={k}>{k % 10}</span>)}
          </span>
        </span>
      ) : <span key={i} aria-hidden="true">{c}</span>)}
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* flip clock countdown                                                */
/* ------------------------------------------------------------------ */
function FlipDigit({ d }) {
  const [cur, setCur] = useState(d)
  const [prev, setPrev] = useState(d)
  const [k, setK] = useState(0)
  useEffect(() => {
    if (d !== cur) { setPrev(cur); setCur(d); setK(x => x + 1) }
  }, [d]) // eslint-disable-line
  return (
    <span className="fx-flip">
      <span className="fx-flip-half top"><span>{cur}</span></span>
      <span className="fx-flip-half bottom"><span>{prev}</span></span>
      {k > 0 && (
        <span key={k} className="fx-flip-anim">
          <span className="fx-flip-half top fold"><span>{prev}</span></span>
          <span className="fx-flip-half bottom unfold"><span>{cur}</span></span>
        </span>
      )}
    </span>
  )
}

function remain(target) {
  const ms = Math.max(0, target - Date.now())
  return { done: ms === 0, d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60 }
}

export function FlipClock({ datetime, className = '' }) {
  const target = toInstant(datetime).getTime()
  const [t, setT] = useState(() => remain(target))
  useEffect(() => { const id = setInterval(() => setT(remain(target)), 1000); return () => clearInterval(id) }, [target])
  if (t.done) return <p className="fx-clock-done">Tantana bo'lib o'tdi. Tashrifingiz uchun rahmat!</p>
  const units = [[t.d, 'kun', 3], [t.h, 'soat', 2], [t.m, 'daqiqa', 2], [t.s, 'soniya', 2]]
  return (
    <div className={`fx-clock ${className}`} role="timer" aria-label={`${t.d} kun ${t.h} soat ${t.m} daqiqa qoldi`}>
      {units.map(([v, l, n]) => {
        const s = String(v).padStart(n === 3 && v < 100 ? 2 : n, '0')
        return (
          <div className="fx-clock-unit" key={l}>
            <div className="fx-clock-digits">{s.split('').map((c, i) => <FlipDigit key={i} d={c} />)}</div>
            <span>{l}</span>
          </div>
        )
      })}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* stylised map with route + pin drop                                  */
/* ------------------------------------------------------------------ */
export function MapCard({ inv, className = '' }) {
  const ref = useRef(null)
  const links = mapLinks(inv.venue)
  useIso(() => {
    const el = ref.current
    if (!el || reduceMotion()) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 75%', once: true } })
      tl.from('.fx-map-street', { drawSVG: 0, duration: .9, stagger: .025, ease: 'power2.out' })
        .from('.fx-map-block', { scale: 0, transformOrigin: '50% 50%', duration: .5, stagger: .02, ease: 'back.out(2)' }, '<.1')
        .from('.fx-map-label > *', { y: 16, opacity: 0, duration: .6, stagger: .08, ease: 'power3.out' }, .3)
        .from('.fx-map-route', { drawSVG: 0, duration: 1.1, ease: 'power2.inOut' }, .7)
        .from('.fx-map-pin', { y: -120, opacity: 0, duration: .9, ease: 'bounce.out' }, 1.5)
    }, el)
    return () => ctx.revert()
  }, [])
  // deterministic abstract streets
  const streets = useMemo(() => {
    let a = 1337
    const r = () => { a = (a * 16807) % 2147483647; return a / 2147483647 }
    const out = []
    for (let i = 0; i < 7; i++) out.push(`M${-20} ${40 + i * 48 + r() * 20} C ${120 + r() * 60} ${20 + i * 48 + r() * 60}, ${240 + r() * 60} ${60 + i * 48 - r() * 60}, ${420} ${40 + i * 48 + r() * 30}`)
    for (let i = 0; i < 6; i++) out.push(`M${30 + i * 70 + r() * 20} -20 C ${20 + i * 70 + r() * 40} 120, ${50 + i * 70 - r() * 40} 220, ${30 + i * 70 + r() * 30} 380`)
    return out
  }, [])
  const blocks = useMemo(() => {
    let a = 99
    const r = () => { a = (a * 16807) % 2147483647; return a / 2147483647 }
    return Array.from({ length: 14 }, () => ({ x: r() * 360 + 10, y: r() * 300 + 20, w: 18 + r() * 34, h: 14 + r() * 26 }))
  }, [])
  return (
    <div ref={ref} className={`fx-map ${className}`}>
      <svg viewBox="0 0 400 360" className="fx-map-svg" aria-hidden="true">
        <path d="M-20 300 C 80 250, 140 330, 240 280 S 380 230, 430 260 L430 380 L-20 380Z" className="fx-map-water" />
        {blocks.map((b, i) => <rect key={i} className="fx-map-block" x={b.x} y={b.y} width={b.w} height={b.h} rx="4" />)}
        {streets.map((d, i) => <path key={i} d={d} className="fx-map-street" />)}
        <path d="M40 340 C 90 300, 120 250, 170 230 S 230 190, 236 150" className="fx-map-route" />
        <g className="fx-map-pin" transform="translate(236 150)">
          <circle r="18" className="fx-map-pulse" />
          <path d="M0 0 C -14 -16 -14 -36 0 -42 C 14 -36 14 -16 0 0Z" className="fx-map-pinbody" />
          <circle cy="-28" r="5" className="fx-map-pindot" />
        </g>
      </svg>
      <div className="fx-map-label">
        <b>{inv.venue.name}</b>
        <span>{inv.venue.address}</span>
        <div className="fx-map-links">
          <a href={links.yandex} target="_blank" rel="noopener">Yandex xarita</a>
          <a href={links.google} target="_blank" rel="noopener">Google xarita</a>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* calendar: card that opens two options                               */
/* ------------------------------------------------------------------ */
export function CalendarButton({ inv, className = '' }) {
  const [open, setOpen] = useState(false)
  return (
    <div className={`fx-cal ${open ? 'open' : ''} ${className}`}>
      <button type="button" className="fx-cal-main" onClick={() => setOpen(o => !o)} aria-expanded={open}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
        Kalendarga qo'shish
      </button>
      <div className="fx-cal-opts">
        <a href={googleCalendarUrl(inv)} target="_blank" rel="noopener">Google kalendar</a>
        <button type="button" onClick={() => downloadIcs(inv)}>iPhone kalendar</button>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* hold-to-confirm with confetti                                       */
/* ------------------------------------------------------------------ */
export function HoldButton({ label, hint = 'Bosib turing', onConfirm, canStart, colors, shapes, disabled, className = '' }) {
  const [p, setP] = useState(0)
  const [tip, setTip] = useState(false)
  const raf = useRef(0), start = useRef(0), btn = useRef(null)
  const DURATION = 1100
  const stop = () => {
    if (!raf.current) return
    cancelAnimationFrame(raf.current); raf.current = 0
    setP(0); setTip(true); setTimeout(() => setTip(false), 1400)
  }
  const begin = () => {
    if (disabled || raf.current) return
    if (canStart && !canStart()) return
    start.current = performance.now()
    const step = (t) => {
      const k = Math.min(1, (t - start.current) / DURATION)
      setP(k)
      if (k < 1) raf.current = requestAnimationFrame(step)
      else {
        raf.current = 0
        navigator.vibrate?.(30)
        const r = btn.current.getBoundingClientRect()
        if (!reduceMotion()) {
          const origin = { x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height / 2) / innerHeight }
          confetti({ particleCount: 90, spread: 80, startVelocity: 38, origin, colors, shapes, scalar: 1.1, ticks: 220 })
          setTimeout(() => confetti({ particleCount: 50, spread: 120, startVelocity: 25, origin, colors, shapes, ticks: 200 }), 180)
        }
        onConfirm?.()
        setTimeout(() => setP(0), 600)
      }
    }
    raf.current = requestAnimationFrame(step)
  }
  const C = 2 * Math.PI * 26
  return (
    <button ref={btn} type="button" className={`fx-hold ${p > 0 ? 'holding' : ''} ${tip ? 'tip' : ''} ${className}`} disabled={disabled}
      onPointerDown={begin} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
      onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); begin() } }}
      onKeyUp={(e) => { if (e.key === ' ' || e.key === 'Enter') stop() }}
      onContextMenu={e => e.preventDefault()}
      style={{ '--p': p }}>
      <span className="fx-hold-fill" aria-hidden="true" />
      <svg className="fx-hold-ring" viewBox="0 0 60 60" aria-hidden="true">
        <circle cx="30" cy="30" r="26" className="bg" />
        <circle cx="30" cy="30" r="26" className="fg" strokeDasharray={C} strokeDashoffset={C * (1 - p)} />
      </svg>
      <span className="fx-hold-text"><b>{label}</b><small>{tip ? 'Oxirigacha bosib turing' : hint}</small></span>
    </button>
  )
}

/* ------------------------------------------------------------------ */
/* RSVP                                                                */
/* ------------------------------------------------------------------ */
const Person = () => <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z" /></svg>

export function Rsvp({ inv, confettiColors, confettiShapes, className = '' }) {
  const [sent, setSent] = useStored(`kelinglar:${inv.slug}:rsvp`, null)
  const [answer, setAnswer] = useState('yes')
  const [name, setName] = useState('')
  const [count, setCount] = useState(1)
  const [err, setErr] = useState('')
  const need = () => { if (!name.trim()) { setErr('Avval ismingizni yozing'); return false } return true }

  if (sent) {
    return (
      <div className={`fx-rsvp-done ${className}`} role="status">
        <svg viewBox="0 0 52 52" className="fx-check" aria-hidden="true"><circle cx="26" cy="26" r="24" /><path d="M15 27l7 7 15-16" /></svg>
        <p className="fx-rsvp-title">{sent.answer === 'yes' ? `Rahmat, ${sent.name}!` : `Rahmat, ${sent.name}`}</p>
        <p className="fx-rsvp-sub">{sent.answer === 'yes' ? `Sizni ${sent.count > 1 ? `${sent.count} kishi bo'lib ` : ''}kutamiz.` : 'Javobingiz qabul qilindi. Duolaringiz biz bilan.'}</p>
        <button type="button" className="fx-link" onClick={() => setSent(null)}>Javobni o'zgartirish</button>
      </div>
    )
  }

  const confirm = () => {
    if (!need()) return
    // TODO(backend): POST /api/v2/invitations/<slug>/rsvp/
    setSent({ name: name.trim(), answer, count: answer === 'yes' ? count : 0, at: Date.now() })
  }

  return (
    <div className={`fx-rsvp ${className}`}>
      <div className={`fx-toggle ${answer}`} role="radiogroup" aria-label="Javobingiz">
        <span className="fx-toggle-pill" aria-hidden="true" />
        <button type="button" role="radio" aria-checked={answer === 'yes'} onClick={() => setAnswer('yes')}>Kelaman</button>
        <button type="button" role="radio" aria-checked={answer === 'no'} onClick={() => setAnswer('no')}>Kela olmayman</button>
      </div>
      <label className="fx-field">
        <span>Ismingiz</span>
        <input value={name} onChange={e => { setName(e.target.value); setErr('') }} placeholder="Masalan, Anvar aka" autoComplete="name" />
      </label>
      {answer === 'yes' && (
        <div className="fx-guests">
          <span className="fx-guests-label">Necha kishi bo'lasiz?</span>
          <div className="fx-guests-row">
            <button type="button" onClick={() => setCount(c => Math.max(1, c - 1))} aria-label="Kamaytirish">−</button>
            <div className="fx-people" aria-live="polite" aria-label={`${count} kishi`}>
              {Array.from({ length: Math.min(count, 8) }, (_, i) => <span key={i} className="fx-person"><Person /></span>)}
              {count > 8 && <b className="fx-more">+{count - 8}</b>}
            </div>
            <button type="button" onClick={() => setCount(c => Math.min(20, c + 1))} aria-label="Oshirish">+</button>
          </div>
        </div>
      )}
      {err && <p className="fx-err" role="alert">{err}</p>}
      <HoldButton label={answer === 'yes' ? 'Kelaman' : 'Javobni yuborish'} onConfirm={confirm} canStart={need}
        colors={confettiColors} shapes={confettiShapes} className={answer} />
      {inv.demo && <p className="fx-note">Bu namuna: javob hech kimga yuborilmaydi.</p>}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* wishes: swipeable card stack                                        */
/* ------------------------------------------------------------------ */
export function WishStack({ inv, initial = [], className = '' }) {
  const [list, setList] = useStored(`kelinglar:${inv.slug}:wishes`, initial)
  const [name, setName] = useState('')
  const [text, setText] = useState('')
  const [err, setErr] = useState('')
  const [drag, setDrag] = useState({ x: 0, y: 0, on: false })
  const [fly, setFly] = useState(0)
  const startP = useRef(null)

  const cycle = (dir = 1) => {
    if (list.length < 2) return
    setFly(dir)
    setTimeout(() => {
      setList([...list.slice(1), list[0]])
      setFly(0); setDrag({ x: 0, y: 0, on: false })
    }, 320)
  }
  const dx = useRef(0)
  const down = (e) => {
    startP.current = { x: e.clientX, y: e.clientY }; dx.current = 0
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* ignore */ }
    setDrag(d => ({ ...d, on: true }))
  }
  const move = (e) => {
    if (!startP.current) return
    dx.current = e.clientX - startP.current.x
    setDrag({ x: dx.current, y: (e.clientY - startP.current.y) * .3, on: true })
  }
  const up = () => {
    if (!startP.current) return
    startP.current = null
    if (Math.abs(dx.current) > 80) cycle(Math.sign(dx.current))
    else setDrag({ x: 0, y: 0, on: false })
  }
  const add = (e) => {
    e.preventDefault()
    if (!name.trim() || !text.trim()) { setErr('Ism va tilakni yozing'); return }
    // TODO(backend): POST /api/v2/invitations/<slug>/wishes/
    setList([{ name: name.trim(), text: text.trim().slice(0, 400), mine: true, k: Date.now() }, ...list])
    setName(''); setText(''); setErr('')
  }

  return (
    <div className={`fx-wishes ${className}`}>
      <div className="fx-stack" aria-live="polite">
        {list.length === 0 && <p className="fx-stack-empty">Birinchi tilakni siz qoldiring</p>}
        {list.slice(0, 4).map((w, i) => {
          const isTop = i === 0
          const style = isTop
            ? {
                transform: `translate(${fly ? fly * 140 + '%' : drag.x + 'px'}, ${drag.y}px) rotate(${fly ? fly * 30 : drag.x / 14}deg)`,
                transition: drag.on && !fly ? 'none' : undefined, opacity: fly ? 0 : 1, zIndex: 10,
              }
            : { transform: `translateY(${i * 14}px) scale(${1 - i * .05}) rotate(${i % 2 ? 3 : -3}deg)`, zIndex: 10 - i }
          return (
            <figure key={w.k || `${w.name}-${w.text.slice(0, 12)}`} className={`fx-wish ${w.mine ? 'mine' : ''} ${isTop ? 'top' : ''}`} style={style}
              {...(isTop ? { onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: up } : {})}>
              <blockquote>{w.text}</blockquote>
              <figcaption>{w.name}</figcaption>
            </figure>
          )
        })}
      </div>
      {list.length > 1 && (
        <div className="fx-stack-nav">
          <button type="button" onClick={() => cycle(-1)} aria-label="Oldingi tilak">‹</button>
          <span>{list.length} ta tilak · suring</span>
          <button type="button" onClick={() => cycle(1)} aria-label="Keyingi tilak">›</button>
        </div>
      )}
      <form className="fx-wish-form" onSubmit={add} noValidate>
        <label className="fx-field"><span>Ismingiz</span><input value={name} onChange={e => { setName(e.target.value); setErr('') }} autoComplete="name" /></label>
        <label className="fx-field"><span>Tilagingiz</span><textarea rows={3} maxLength={400} value={text} onChange={e => { setText(e.target.value); setErr('') }} /></label>
        {err && <p className="fx-err" role="alert">{err}</p>}
        <button type="submit" className="fx-btn">Tilak qoldirish</button>
      </form>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* pointer sparkle trail (canvas)                                      */
/* ------------------------------------------------------------------ */
export function SparkleTrail({ color = '255, 220, 150' }) {
  const ref = useRef(null)
  useEffect(() => {
    if (reduceMotion() || isLite()) return
    const c = ref.current, g = c.getContext('2d')
    let w, h, dpr, parts = [], raf
    const size = () => { dpr = dprCap(); w = c.width = innerWidth * dpr; h = c.height = innerHeight * dpr }
    size(); addEventListener('resize', size)
    const add = (e) => {
      for (let i = 0; i < 3; i++) parts.push({ x: e.clientX * dpr, y: e.clientY * dpr, vx: (Math.random() - .5) * 2 * dpr, vy: (Math.random() - .8) * 2 * dpr, life: 1, r: (1 + Math.random() * 2.2) * dpr })
    }
    addEventListener('pointermove', add, { passive: true })
    const loop = () => {
      g.clearRect(0, 0, w, h)
      parts = parts.filter(p => (p.life -= .022) > 0)
      for (const p of parts) {
        p.x += p.vx; p.y += p.vy; p.vy += .03 * dpr
        g.beginPath(); g.fillStyle = `rgba(${color}, ${p.life})`; g.shadowBlur = 8 * dpr; g.shadowColor = `rgba(${color}, ${p.life})`
        g.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2); g.fill()
      }
      raf = requestAnimationFrame(loop)
    }
    loop()
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); removeEventListener('pointermove', add) }
  }, [color])
  return <canvas ref={ref} className="fx-sparkle" aria-hidden="true" />
}

/* ------------------------------------------------------------------ */
/* section reveal helper for templates                                 */
/* ------------------------------------------------------------------ */
export function useReveal(scope, selector = '.fx-rv') {
  useIso(() => {
    const el = scope.current
    if (!el) return
    if (reduceMotion()) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray(selector).forEach(n => {
        gsap.from(n, { y: 50, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: n, start: 'top 88%', once: true } })
      })
    }, el)
    return () => ctx.revert()
  }, [])
}

export function InviteCredit({ inv, className = '' }) {
  const m = inv ? musicOf(inv.music) : {}
  return (
    <footer className={`fx-credit ${className}`}>
      <a href="/" target="_blank" rel="noopener">kelinglar.uz — o'z taklifnomangizni yarating</a>
      {m.credit && <small className="fx-credit-music">Musiqa: {m.credit}</small>}
    </footer>
  )
}

/* ------------------------------------------------------------------ */
/* gate state: locks scroll until opened                               */
/* ------------------------------------------------------------------ */
export function useGateState(preview) {
  const [open, setOpen] = useState(!!preview)
  useEffect(() => {
    const root = document.documentElement
    if (!open) { root.style.overflow = 'hidden'; scrollTo(0, 0) }
    else { root.style.overflow = ''; requestAnimationFrame(() => ScrollTrigger.refresh()) }
    return () => { root.style.overflow = '' }
  }, [open])
  return [open, setOpen]
}

/* ------------------------------------------------------------------ */
/* words light up one by one while scrolling                           */
/* ------------------------------------------------------------------ */
export function ScrubText({ text, className = '', as: Tag = 'p' }) {
  const ref = useRef(null)
  useIso(() => {
    const el = ref.current
    if (!el || reduceMotion()) return
    const ctx = gsap.context(() => {
      gsap.fromTo(el.querySelectorAll('.fx-w'), { opacity: .14 }, {
        opacity: 1, stagger: .1, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true },
      })
    }, el)
    return () => ctx.revert()
  }, [text])
  return (
    <Tag ref={ref} className={`fx-scrub ${className}`} aria-label={text}>
      {text.split(' ').map((w, i) => <span key={i} className="fx-w" aria-hidden="true">{w} </span>)}
    </Tag>
  )
}

/* ------------------------------------------------------------------ */
/* pointer tilt (3D)                                                   */
/* ------------------------------------------------------------------ */
export function useTilt(max = 10) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el || reduceMotion() || matchMedia('(hover: none)').matches) return
    const rx = gsap.quickTo(el, 'rotationX', { duration: .5, ease: 'power3' })
    const ry = gsap.quickTo(el, 'rotationY', { duration: .5, ease: 'power3' })
    gsap.set(el, { transformPerspective: 900 })
    const move = (e) => {
      const r = el.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5
      rx(-y * max); ry(x * max)
      el.style.setProperty('--mx', `${(x + .5) * 100}%`); el.style.setProperty('--my', `${(y + .5) * 100}%`)
    }
    const leave = () => { rx(0); ry(0) }
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', leave)
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave) }
  }, [max])
  return ref
}

/* ------------------------------------------------------------------ */
/* event programme: line draws itself with scroll                      */
/* ------------------------------------------------------------------ */
export function Program({ items, className = '' }) {
  const ref = useRef(null)
  useIso(() => {
    const el = ref.current
    if (!el || reduceMotion()) return
    const ctx = gsap.context(() => {
      gsap.fromTo('.fx-prog-line i', { scaleY: 0 }, {
        scaleY: 1, ease: 'none', transformOrigin: 'top',
        scrollTrigger: { trigger: el, start: 'top 70%', end: 'bottom 60%', scrub: true },
      })
      gsap.utils.toArray('.fx-prog-item').forEach((it) => {
        gsap.from(it, { x: 30, opacity: 0, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: it, start: 'top 78%', toggleActions: 'play none none reverse' } })
        ScrollTrigger.create({ trigger: it, start: 'top 62%', onToggle: s => it.classList.toggle('on', s.isActive || s.progress > 0), end: 'bottom -9999' })
      })
    }, el)
    return () => ctx.revert()
  }, [])
  if (!items?.length) return null
  return (
    <ol ref={ref} className={`fx-prog ${className}`}>
      <span className="fx-prog-line" aria-hidden="true"><i /></span>
      {items.map((p, i) => (
        <li key={i} className="fx-prog-item">
          <span className="fx-prog-dot" aria-hidden="true" />
          <time>{p.time}</time>
          <b>{p.title}</b>
          {p.note && <span>{p.note}</span>}
        </li>
      ))}
    </ol>
  )
}

/* ================================================================== */
/* PREMIUM TOOLKIT                                                     */
/* ================================================================== */

/** Unsplash surati: o'lcham va sifat bilan. */
export const img = (url, w = 1400, q = 80) => (!url ? '' : /^https:\/\/images\.unsplash\.com\//.test(url) ? `${url}?auto=format&fit=crop&w=${w}&q=${q}` : url)

/** Google Fonts manzili: gfonts('Bodoni+Moda:ital,wght@0,400;1,400', 'Jost:wght@300;400') */
export const gfonts = (...families) => `https://fonts.googleapis.com/css2?${families.map(f => `family=${f}`).join('&')}&display=swap`

/** Shablon o'z shriftlarini o'zi yuklaydi (index.html'ni og'irlashtirmaslik uchun). */
export function useFonts(href) {
  useEffect(() => {
    if (!href || document.querySelector(`link[data-fonts="${CSS.escape(href)}"]`)) return
    const l = document.createElement('link')
    l.rel = 'stylesheet'; l.href = href; l.dataset.fonts = href
    document.head.appendChild(l)
    l.onload = () => document.fonts.ready.then(() => ScrollTrigger.refresh())
  }, [href])
}

/** Haqiqiy surat: yuklanganda yumshoq paydo bo'ladi, buzilsa yashirinadi (orqa fon gradienti qoladi). */
export function Photo({ src, w = 1400, alt = '', className = '', style, eager = false, ...rest }) {
  const [ok, setOk] = useState(false)
  if (!src) return null
  return (
    <img src={img(src, w)} alt={alt} className={`fx-photo ${ok ? 'ok' : ''} ${className}`} style={style}
      loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false}
      onLoad={() => setOk(true)} onError={(e) => { e.currentTarget.style.visibility = 'hidden' }} {...rest} />
  )
}

/** Plyonka donadorligi — butun sahifaga premium "film" teksturasi. */
export function Grain({ opacity = 0.08, blend = 'overlay' }) {
  if (isLite()) return null
  return <div className="fx-grain" style={{ opacity, mixBlendMode: blend }} aria-hidden="true" />
}

/** Haqiqiy oltin folga suratidan yasalgan matn (background-clip: text). */
export function GoldText({ as: Tag = 'span', children, className = '', foil = PHOTOS.goldFoil, ...rest }) {
  return <Tag className={`fx-gold ${className}`} style={{ '--foil': `url(${img(foil, 1200)})` }} {...rest}>{children}</Tag>
}

/**
 * Tirnab ochiladigan karta (lotereya kabi). Ustki qatlam — surat yoki rang.
 * Ichidagi children ostida turadi. 55% tirnalganda qatlam to'liq eriydi va onDone chaqiriladi.
 */
export function ScratchCard({ cover, coverColor = '#c9a24b', hint = 'Tirnab oching', children, onDone, className = '', brush = 24, threshold = 0.55, storeKey, revealed = false }) {
  const wrap = useRef(null), cv = useRef(null)
  const [done, setDone] = useState(() => {
    if (revealed) return true
    try { return !!(storeKey && localStorage.getItem(storeKey)) } catch { return false }
  })
  useEffect(() => {
    if (revealed) setDone(true)
  }, [revealed])
  useEffect(() => {
    if (done) return
    const c = cv.current, el = wrap.current, g = c.getContext('2d')
    let dpr, W, H, drawing = false, last = null
    const cols = 16, rows = 10, hit = new Set()
    const paint = (image) => {
      g.globalCompositeOperation = 'source-over'
      g.fillStyle = coverColor; g.fillRect(0, 0, W, H)
      if (image) {
        const s = Math.max(W / image.width, H / image.height)
        g.drawImage(image, (W - image.width * s) / 2, (H - image.height * s) / 2, image.width * s, image.height * s)
      } else {
        const gr = g.createLinearGradient(0, 0, W, H)
        gr.addColorStop(0, '#8a6a2a'); gr.addColorStop(.3, '#f3dc9a'); gr.addColorStop(.55, '#b8913f'); gr.addColorStop(.8, '#f6e7b8'); gr.addColorStop(1, '#8a6a2a')
        g.fillStyle = gr; g.fillRect(0, 0, W, H)
      }
      g.fillStyle = 'rgba(40,25,5,.55)'; g.font = `600 ${13 * dpr}px system-ui, sans-serif`; g.textAlign = 'center'
      g.fillText(hint.toUpperCase().split('').join(String.fromCharCode(8202)), W / 2, H / 2 + 5 * dpr)
    }
    const size = () => {
      dpr = dprCap()
      const r = el.getBoundingClientRect(); W = c.width = r.width * dpr; H = c.height = r.height * dpr
      paint(imgEl.complete && imgEl.naturalWidth ? imgEl : null)
    }
    const imgEl = new Image(); imgEl.crossOrigin = 'anonymous'
    if (cover) { imgEl.onload = () => paint(imgEl); imgEl.src = img(cover, 900) }
    size()
    const pos = (e) => { const r = c.getBoundingClientRect(); return { x: (e.clientX - r.left) * dpr, y: (e.clientY - r.top) * dpr, rx: (e.clientX - r.left) / r.width, ry: (e.clientY - r.top) / r.height } }
    const scratch = (p) => {
      g.globalCompositeOperation = 'destination-out'
      g.lineWidth = brush * 2 * dpr; g.lineCap = 'round'; g.lineJoin = 'round'
      g.beginPath(); g.moveTo((last || p).x, (last || p).y); g.lineTo(p.x, p.y); g.stroke()
      last = p
      const span = brush / (el.offsetWidth / cols)
      for (let i = -span; i <= span; i++) for (let j = -span; j <= span; j++) {
        const cx = Math.floor(p.rx * cols + i * .7), cy = Math.floor(p.ry * rows + j * .7)
        if (cx >= 0 && cy >= 0 && cx < cols && cy < rows) hit.add(cx + cy * cols)
      }
      if (hit.size / (cols * rows) > threshold) finish()
    }
    let finished = false
    const finish = () => {
      if (finished) return; finished = true
      gsap.to(c, { opacity: 0, duration: .7, onComplete: () => { setDone(true); try { storeKey && localStorage.setItem(storeKey, '1') } catch { /* */ } } })
      navigator.vibrate?.(20); onDone?.()
    }
    const down = (e) => { drawing = true; last = null; c.setPointerCapture?.(e.pointerId); scratch(pos(e)) }
    const move = (e) => { if (drawing) scratch(pos(e)) }
    const up = () => { drawing = false; last = null }
    c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move)
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up)
    const ro = new ResizeObserver(size); ro.observe(el)
    return () => { ro.disconnect(); c.removeEventListener('pointerdown', down); c.removeEventListener('pointermove', move); c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', up) }
  }, [done]) // eslint-disable-line
  return (
    <div ref={wrap} className={`fx-scratch ${done ? 'done' : ''} ${className}`}>
      <div className="fx-scratch-inner">{children}</div>
      {!done && <canvas ref={cv} className="fx-scratch-cv" aria-label={hint} role="img" />}
    </div>
  )
}

/** Sahifa bo'ylab parallaks: [data-speed] atributli elementlar skroll bilan siljiydi. */
export function useParallax(scope) {
  useIso(() => {
    const el = scope.current
    if (!el || reduceMotion()) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray('[data-speed]', el).forEach(n => {
        const s = parseFloat(n.dataset.speed)
        gsap.fromTo(n, { yPercent: -s * 50 }, { yPercent: s * 50, ease: 'none', scrollTrigger: { trigger: n.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } })
      })
    }, el)
    return () => ctx.revert()
  }, [])
}
