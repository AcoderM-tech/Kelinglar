import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import './bitiruv.css'
import { formatDate, toInstant } from '../lib/date.js'
import { SAMPLE_WISHES } from '../data/invitations.js'
import {
  CalendarButton, Grain, InviteCredit, MapCard, Odometer, Photo, Rsvp, ScrubText, WishStack,
  gfonts, gsap, reduceMotion, ScrollTrigger, SplitText, useFonts, useGateState, useIso, useMusic, useSmoothScroll, useTilt,
} from '../components/fx.jsx'

/* BITIRUV — "chrome prom night".
   Qora oyna, xrom kumush harflar, shampan urg'u va elektr-ko'k aks. Syne (keng displey) + Space Mono.
   Imzo: "Bitiruv chiptasi" (boarding pass) — javobdan keyin qirqimini perforatsiya bo'ylab yirtib tashlaysiz. */

/* har so'z alohida xrom gradient oladi (ko'p qatorli sarlavhalarda ham "ufq" chizig'i to'g'ri turadi) */
const Chrome = ({ children }) => [].concat(children).join('').split(' ').map((w, i, a) => (
  <Fragment key={i}><span className="bt-chrome bt-w">{w}</span>{i < a.length - 1 ? ' ' : ''}</Fragment>
))

const SILVER = ['#ffffff', '#d8d9e0', '#e9d7b0', '#9fb6ff', '#a9abb8']

/* .bt-fit elementlarini o'z konteyneri kengligiga sig'diradi; data-max = ekran balandligidan ulush */
function useFitAll(scope, deps = []) {
  useIso(() => {
    const root = scope.current
    if (!root) return
    const fit = () => {
      root.querySelectorAll('.bt-fit').forEach(el => {
        const p = el.parentElement, cs = getComputedStyle(p)
        const cw = p.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
        el.style.fontSize = '100px'
        const w = el.scrollWidth || 1
        const max = innerHeight * parseFloat((innerWidth >= 900 && el.dataset.maxd) || el.dataset.max || 1)
        el.style.fontSize = `${Math.max(12, Math.min(max, (100 * cw) / w))}px`
      })
    }
    fit()
    const ro = new ResizeObserver(fit); ro.observe(root)
    const f = document.fonts
    f?.addEventListener?.('loadingdone', fit)
    f?.ready.then(fit)
    return () => { ro.disconnect(); f?.removeEventListener?.('loadingdone', fit) }
  }, deps)
}

/* ---------------------------------------------------------------- */
/* disko shar aksi: aylanayotgan shardan tushgan nur chiziqlari       */
/* ---------------------------------------------------------------- */
function Glints({ boost }) {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current, g = c.getContext('2d')
    let w, h, dpr, raf, last = performance.now()
    const size = () => { dpr = Math.min(2, devicePixelRatio || 1); w = c.width = c.offsetWidth * dpr; h = c.height = c.offsetHeight * dpr }
    size(); addEventListener('resize', size)
    const still = reduceMotion()
    const tint = () => { const r = Math.random(); return r < .62 ? [255, 255, 255] : r < .84 ? [170, 195, 255] : [240, 220, 175] }
    const mk = (init) => ({
      x: init ? Math.random() * w : -Math.random() * 200 * dpr, y: Math.random() * h,
      len: (30 + Math.random() * 150) * dpr, th: (.6 + Math.random() * 1.8) * dpr,
      v: (20 + Math.random() * 70) * dpr, a: (Math.random() - .5) * .22, p: Math.random() * 6.28, ps: 1 + Math.random() * 3, col: tint(),
    })
    const N = innerWidth < 600 ? 60 : 110
    const S = Array.from({ length: N }, () => mk(true))
    const F = Array.from({ length: innerWidth < 600 ? 6 : 10 }, () => ({ x: Math.random(), y: Math.random(), t: Math.random(), s: .4 + Math.random() * .8 }))
    const loop = (now) => {
      const dt = Math.min(.05, (now - last) / 1000); last = now
      const m = boost.current
      g.clearRect(0, 0, w, h)
      g.globalCompositeOperation = 'lighter'
      for (const s of S) {
        if (!still) { s.x += s.v * m * dt; s.p += s.ps * dt }
        if (s.x - s.len > w) Object.assign(s, mk(false))
        const al = (.25 + .75 * Math.max(0, Math.sin(s.p))) * Math.min(1, .55 + m * .1)
        const L = s.len * (1 + (m - 1) * .35)
        g.save(); g.translate(s.x, s.y); g.rotate(s.a)
        const gr = g.createLinearGradient(-L, 0, 0, 0)
        const [r, gg, b] = s.col
        gr.addColorStop(0, `rgba(${r},${gg},${b},0)`); gr.addColorStop(.75, `rgba(${r},${gg},${b},${al * .55})`); gr.addColorStop(1, `rgba(${r},${gg},${b},${al})`)
        g.strokeStyle = gr; g.lineWidth = s.th; g.lineCap = 'round'
        g.beginPath(); g.moveTo(-L, 0); g.lineTo(0, 0); g.stroke()
        g.restore()
      }
      // 4 nurli yaltirash (flare) — mayda kesishgan chiziqlar
      for (const f of F) {
        if (!still) f.t += dt * .55 * f.s * Math.max(1, m * .5)
        if (f.t > 1) { f.t = 0; f.x = Math.random(); f.y = Math.random() * .8 }
        const k = Math.sin(f.t * Math.PI), R = (10 + 26 * f.s) * k * dpr, X = f.x * w, Y = f.y * h
        if (R < .5) continue
        for (const [dx, dy, rr] of [[1, 0, R], [0, 1, R * 1.25], [.7, .7, R * .4], [.7, -.7, R * .4]]) {
          const gr = g.createLinearGradient(X - dx * rr, Y - dy * rr, X + dx * rr, Y + dy * rr)
          gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, `rgba(255,255,255,${.9 * k})`); gr.addColorStop(1, 'rgba(255,255,255,0)')
          g.strokeStyle = gr; g.lineWidth = 1.2 * dpr
          g.beginPath(); g.moveTo(X - dx * rr, Y - dy * rr); g.lineTo(X + dx * rr, Y + dy * rr); g.stroke()
        }
      }
      g.globalCompositeOperation = 'source-over'
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', size) }
  }, [boost])
  return <canvas ref={ref} className="bt-glints" aria-hidden="true" />
}

/* ---------------------------------------------------------------- */
/* xrom raqamli countdown                                            */
/* ---------------------------------------------------------------- */
function remain(target) {
  const ms = Math.max(0, target - Date.now())
  return { done: ms === 0, d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60 }
}
function ChromeClock({ datetime }) {
  const target = toInstant(datetime).getTime()
  const [t, setT] = useState(() => remain(target))
  useEffect(() => { const id = setInterval(() => setT(remain(target)), 1000); return () => clearInterval(id) }, [target])
  if (t.done) return <p className="bt-clock-done">Kecha bo'lib o'tdi. Kelajak muborak!</p>
  const units = [[t.d, 'kun', t.d > 99 ? 3 : 2], [t.h, 'soat', 2], [t.m, 'daqiqa', 2], [t.s, 'soniya', 2]]
  return (
    <div className="bt-clock" role="timer" aria-label={`${t.d} kun ${t.h} soat ${t.m} daqiqa qoldi`}>
      {units.map(([v, l, n], i) => (
        <div className="bt-clock-u" key={l}>
          <span className="bt-clock-d" aria-hidden="true">
            {String(v).padStart(n, '0').split('').map((ch, k) => <span className="bt-cd" key={k}><span key={ch} className="bt-cd-in bt-chrome">{ch}</span></span>)}
          </span>
          <span className="bt-clock-l">{l}</span>
          {i < 3 && <i className="bt-clock-sep" aria-hidden="true" />}
        </div>
      ))}
    </div>
  )
}

/* deterministik QR-ga o'xshash naqsh va shtrix-kod */
function rng(seed) {
  let a = [...seed].reduce((s, ch) => (s * 31 + ch.charCodeAt(0)) % 2147483647, 11) || 11
  return () => { a = (a * 16807) % 2147483647; return a / 2147483647 }
}
function QrPattern({ seed }) {
  const cells = useMemo(() => {
    const r = rng(seed), N = 23, out = []
    const finder = (x, y) => [[0, 0], [N - 7, 0], [0, N - 7]].some(([fx, fy]) => x >= fx && x < fx + 8 && y >= fy && y < fy + 8)
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!finder(x, y) && r() > .52) out.push([x, y])
    return out
  }, [seed])
  const F = (x, y) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width="7" height="7" /><rect x={x + 1} y={y + 1} width="5" height="5" className="bt-qr-w" /><rect x={x + 2} y={y + 2} width="3" height="3" />
    </g>
  )
  return (
    <svg viewBox="0 0 23 23" className="bt-qr" aria-hidden="true" shapeRendering="crispEdges">
      {cells.map(([x, y]) => <rect key={`${x}.${y}`} x={x} y={y} width="1" height="1" />)}
      {F(0, 0)}{F(16, 0)}{F(0, 16)}
    </svg>
  )
}
function Barcode({ seed }) {
  const bars = useMemo(() => {
    const r = rng(seed + 'b'); let x = 0
    return Array.from({ length: 54 }, () => { const w = 1 + Math.floor(r() * 3.2); const b = { x, w }; x += w + 1 + Math.floor(r() * 2.4); return b })
  }, [seed])
  const W = bars.at(-1).x + bars.at(-1).w
  return (
    <svg viewBox={`0 0 ${W} 30`} preserveAspectRatio="none" className="bt-bar" aria-hidden="true">
      {bars.map((b, i) => <rect key={i} x={b.x} y="0" width={b.w} height="30" />)}
    </svg>
  )
}

/* ---------------------------------------------------------------- */
/* imzo: Bitiruv chiptasi (boarding pass) — fizik yirtilish          */
/* ---------------------------------------------------------------- */
function BoardingPass({ inv, date, seat, flight, school }) {
  const main = useRef(null), stub = useRef(null), drag = useRef(null), raf = useRef(0)
  const key = `kelinglar:${inv.slug}`
  const readSent = () => { try { return JSON.parse(localStorage.getItem(`${key}:rsvp`)) } catch { return null } }
  const [sent, setSent] = useState(readSent)
  const confirmed = sent?.answer === 'yes'
  const [torn, setTorn] = useState(() => { try { return readSent()?.answer === 'yes' && localStorage.getItem(`${key}:bt-torn`) === '1' } catch { return false } })

  useEffect(() => {
    const el = main.current
    const check = () => {
      const s = el.querySelector('.fx-rsvp-done') ? readSent() : null
      setSent(prev => (JSON.stringify(prev) === JSON.stringify(s) ? prev : s))
    }
    check()
    const mo = new MutationObserver(check); mo.observe(el, { childList: true, subtree: true })
    return () => { mo.disconnect(); cancelAnimationFrame(raf.current) }
  }, []) // eslint-disable-line

  useEffect(() => {
    if (confirmed || !torn) return
    setTorn(false)
    try { localStorage.removeItem(`${key}:bt-torn`) } catch { /* */ }
  }, [confirmed]) // eslint-disable-line

  const desk = () => matchMedia('(min-width: 900px)').matches
  const finish = () => { setTorn(true); try { localStorage.setItem(`${key}:bt-torn`, '1') } catch { /* */ } }

  const fall = (vx, vy, vr) => {
    const el = stub.current
    if (!el || reduceMotion()) { finish(); return }
    const st = { x: gsap.getProperty(el, 'x'), y: gsap.getProperty(el, 'y'), r: gsap.getProperty(el, 'rotation'), vx, vy, vr }
    let last = performance.now()
    navigator.vibrate?.(28)
    const step = (now) => {
      const dt = Math.min(.033, (now - last) / 1000); last = now
      st.vy += 2600 * dt; st.vx *= .995; st.vr *= .995
      st.x += st.vx * dt; st.y += st.vy * dt; st.r += st.vr * dt
      gsap.set(el, { x: st.x, y: st.y, rotation: st.r })
      if (el.getBoundingClientRect().top > innerHeight + 40) { finish(); return }
      raf.current = requestAnimationFrame(step)
    }
    raf.current = requestAnimationFrame(step)
  }

  const down = (e) => {
    if (!confirmed || torn) return
    drag.current = { x: e.clientX, y: e.clientY, t: performance.now(), lx: e.clientX, ly: e.clientY, vx: 0, vy: 0, pull: 0 }
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* */ }
    stub.current.classList.add('grab')
  }
  const move = (e) => {
    const d = drag.current
    if (!d) return
    const now = performance.now(), dt = Math.max(1, now - d.t)
    d.vx = d.vx * .6 + ((e.clientX - d.lx) / dt) * 1000 * .4
    d.vy = d.vy * .6 + ((e.clientY - d.ly) / dt) * 1000 * .4
    d.lx = e.clientX; d.ly = e.clientY; d.t = now
    const dx = e.clientX - d.x, dy = e.clientY - d.y, D = desk()
    const pull = Math.max(0, D ? dx : dy), cross = D ? dy : dx
    d.pull = pull
    // perforatsiya bir chetidan yirtiladi: burchakdan aylanadi
    if (D) gsap.set(stub.current, { x: pull * .7, y: cross * .15, rotation: pull * .09 })
    else gsap.set(stub.current, { y: pull * .7, x: cross * .15, rotation: -pull * .08 })
    if (pull > 120) release(true)
  }
  const release = (force = false) => {
    const d = drag.current
    if (!d) return
    drag.current = null
    stub.current?.classList.remove('grab')
    const D = desk()
    const fling = (D ? d.vx : d.vy) > 600
    if (force || (d.pull > 60 && fling) || d.pull > 100) {
      const vx = D ? Math.max(300, d.vx) : d.vx * .6 - 60
      const vy = D ? Math.min(-200, d.vy - 380) : Math.max(-200, d.vy * .3 - 420)
      fall(vx, vy, D ? 220 : -260)
    } else {
      gsap.to(stub.current, { x: 0, y: 0, rotation: 0, duration: .9, ease: 'elastic.out(1, .4)' })
    }
  }

  const venueShort = inv.venue.name.replace(/["“”]/g, '').split(/[,(]/)[0].replace(/banket zali|restorani|to'yxonasi/i, '').trim()
  return (
    <div className={`bt-pass ${confirmed ? 'can-tear' : ''} ${torn ? 'torn' : ''}`}>
      <div ref={main} className="bt-pass-main">
        <div className="bt-pass-head">
          <b>Bitiruv chiptasi</b>
          <span>Boarding pass · {flight}</span>
        </div>
        <div className="bt-pass-route">
          <div><small>Qayerdan</small><b>MKT</b><span>{school}</span></div>
          <div className="bt-pass-path" aria-hidden="true">
            <i />
            <svg viewBox="0 0 40 24"><path d="M20 3 1 10l19 7 19-7z M8 13v6c4 3 20 3 24 0v-6" /><path d="M38 10v8" /></svg>
            <i />
          </div>
          <div className="r"><small>Qayerga</small><b>KLJ</b><span>Kelajak</span></div>
        </div>
        <dl className="bt-pass-grid">
          <div><dt>Reys</dt><dd>{flight}</dd></div>
          <div><dt>Sana</dt><dd>{date.day} {date.month.slice(0, 3).toUpperCase()}</dd></div>
          <div><dt>Boarding</dt><dd>{date.time}</dd></div>
          <div><dt>Gate</dt><dd>{venueShort}</dd></div>
          <div><dt>O'rin</dt><dd>{seat}</dd></div>
          <div><dt>Klass</dt><dd>{inv.extra?.dressCode || 'Kechki'}</dd></div>
        </dl>
        <Rsvp inv={inv} confettiColors={SILVER} confettiShapes={['square']} className="bt-rsvp" />
        {torn && <p className="bt-pass-cleared" role="status"><b>Cleared</b> Nazoratdan o'tdingiz — kechada ko'rishguncha!</p>}
      </div>
      {!torn ? (
        <div ref={stub} className="bt-pass-stub" onPointerDown={down} onPointerMove={move} onPointerUp={() => release()} onPointerCancel={() => release()}>
          <span className="bt-holo" aria-hidden="true" />
          <div className="bt-stub-in">
            <div className="bt-stub-f">
              <span><small>Yo'lovchi</small><b>{confirmed ? sent.name : 'Bitiruvchi'}</b></span>
              <span><small>O'rin</small><b>{seat}</b></span>
              <span><small>Reys</small><b>{flight}</b></span>
            </div>
            <QrPattern seed={inv.slug + flight} />
          </div>
          <Barcode seed={inv.slug} />
          <p className="bt-stub-hint">{confirmed ? <><b>Perforatsiya bo'ylab yirting</b><i aria-hidden="true" /></> : 'Javobingizdan so\'ng faollashadi'}</p>
        </div>
      ) : (
        <p className="bt-pass-after">Qirqim nazoratchida qoldi. Chiptaning asosiy qismi — sizga esdalik.</p>
      )}
    </div>
  )
}

/* ---------------------------------------------------------------- */
export default function Bitiruv({ inv, preview = false, embed = false }) {
  useFonts(gfonts('Syne:wght@500;600;700;800', 'Space+Mono:wght@400;700'))
  const root = useRef(null), gate = useRef(null), heroRef = useRef(null), heroTl = useRef(null)
  const boost = useRef(1)
  const [open, setOpen] = useGateState(preview)
  const [opening, setOpening] = useState(false)
  const music = useMusic(inv.music, embed)
  const tilt = useTilt(8)
  useSmoothScroll(open && !embed)

  const date = formatDate(inv.datetime)
  const g = inv.gallery || []
  const school = inv.extra?.school || inv.hosts.split(',')[0]
  const classM = inv.hosts.match(/(\d+)\s*-\s*["“«]([A-Za-zА-Яа-я])["”»]/) || inv.hosts.match(/(\d+)\s*-\s*([A-ZА-Я])\b/)
  const seat = classM ? `${classM[1]}${classM[2].toUpperCase()}` : 'VIP'
  const flight = `PROM${String(date.year).slice(2)}`
  const years = Number(inv.extra?.years) || 11
  const days = Math.round((years * 180) / 100) * 100
  const lessons = Math.round((years * 180 * 6) / 1000) * 1000
  const words = inv.eventLabel.toUpperCase().split(/\s+/).filter(Boolean)
  const nameKey = inv.names.join('|')
  const venueShort = inv.venue.name.replace(/["“”]/g, '').split(',')[0]
  const isBlackTie = /black\s*tie/i.test(inv.extra?.dressCode || '')

  useFitAll(root, [nameKey, inv.eventLabel])

  /* hero intro */
  useIso(() => {
    const el = root.current
    if (reduceMotion()) return
    const q = gsap.utils.selector(el)
    const split = new SplitText(q('.bt-hero-names')[0], { type: 'words', mask: 'words' })
    const tl = gsap.timeline({ paused: true })
    tl.from(q('.bt-hero-title .bt-line > span'), { yPercent: 105, duration: 1.3, stagger: .12, ease: 'expo.out' }, 0)
      .fromTo(q('.bt-hero-title'), { '--sheen': '120%' }, { '--sheen': '-20%', duration: 2.2, ease: 'power2.inOut' }, .2)
      .from(q('.bt-hero-year'), { yPercent: 40, opacity: 0, duration: 1.4, ease: 'expo.out' }, .15)
      .from(split.words, { yPercent: 110, duration: 1, stagger: .05, ease: 'expo.out' }, .45)
      .from(q('.bt-hero-top > *, .bt-hero-meta > div'), { y: 18, opacity: 0, duration: .9, stagger: .05, ease: 'power3.out' }, .5)
      .from(q('.bt-hero-ph'), { scale: 1.2, duration: 2.4, ease: 'expo.out' }, 0)
      .call(() => q('.bt-hero-title')[0]?.style.removeProperty('--sheen'))
    heroTl.current = tl
    if (open) tl.play()
    return () => { tl.kill(); split.revert() }
  }, [nameKey])

  /* scroll sahnalari */
  useIso(() => {
    const el = root.current
    if (reduceMotion()) return
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(el)
      // xrom yaltirashi skroll bilan bog'liq
      ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom', onUpdate: (s) => el.style.setProperty('--scroll-sheen', `${(1 - ((s.progress * 6) % 1)) * 140 - 20}%`) })
      gsap.to(q('.bt-hero-ph img'), { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.bt-hero', start: 'top top', end: 'bottom top', scrub: true } })
      gsap.to(q('.bt-hero-year'), { yPercent: -30, ease: 'none', scrollTrigger: { trigger: '.bt-hero', start: 'top top', end: 'bottom top', scrub: true } })

      // greeting: surat parda kabi ochiladi
      gsap.fromTo(q('.bt-greet-ph'), { clipPath: 'inset(30% 12% 30% 12%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: '.bt-greet-ph', start: 'top 95%', end: 'top 30%', scrub: true } })
      gsap.fromTo(q('.bt-greet-ph img'), { scale: 1.35 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.bt-greet-ph', start: 'top bottom', end: 'bottom top', scrub: true } })

      // yillar: fon surati parallaks, qatorlar chiziq bilan ochiladi
      gsap.fromTo(q('.bt-years-ph img'), { yPercent: -10, scale: 1.15 }, { yPercent: 10, scale: 1, ease: 'none', scrollTrigger: { trigger: '.bt-years', start: 'top bottom', end: 'bottom top', scrub: true } })
      gsap.utils.toArray(q('.bt-stat')).forEach(s => {
        gsap.from(s.querySelector('.bt-rule'), { scaleX: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: s, start: 'top 88%', once: true } })
        gsap.from(s.querySelectorAll('.bt-stat-l'), { y: 20, opacity: 0, duration: .9, delay: .2, ease: 'power3.out', scrollTrigger: { trigger: s, start: 'top 88%', once: true } })
      })

      // sana: xrom sana katta bo'lib keladi
      gsap.from(q('.bt-date'), { scale: .8, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.bt-when', start: 'top 70%', once: true } })

      // lineup: har qator ustidan nur o'tadi
      gsap.utils.toArray(q('.bt-lu-row')).forEach(r => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: r, start: 'top 85%', once: true } })
        tl.from(r.querySelector('.bt-rule'), { scaleX: 0, duration: 1, ease: 'expo.out' })
          .from(r.querySelectorAll('.bt-lu-n, time, b, .bt-lu-note'), { y: 26, opacity: 0, duration: .8, stagger: .06, ease: 'power3.out' }, .1)
          .fromTo(r.querySelector('.bt-lu-sweep'), { xPercent: -100, opacity: 1 }, { xPercent: 260, duration: 1.1, ease: 'power2.inOut' }, .2)
      })
      gsap.fromTo(q('.bt-lu-ph img'), { scale: 1.25, rotate: -4 }, { scale: 1, rotate: 0, ease: 'none', scrollTrigger: { trigger: '.bt-lineup', start: 'top bottom', end: 'bottom top', scrub: true } })

      // dress code
      gsap.from(q('.bt-dress-card'), { y: 90, rotateX: 18, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.bt-dress', start: 'top 75%', once: true } })
      // venue
      gsap.fromTo(q('.bt-venue-ph img'), { scale: 1.3 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.bt-venue', start: 'top bottom', end: 'bottom top', scrub: true } })
      // ending
      gsap.fromTo(q('.bt-end-ph img'), { scale: 1.3, yPercent: -6 }, { scale: 1, yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.bt-end', start: 'top bottom', end: 'bottom bottom', scrub: true } })
      gsap.from(q('.bt-end-line > span'), { yPercent: 110, duration: 1.3, stagger: .12, ease: 'expo.out', scrollTrigger: { trigger: '.bt-end', start: 'top 55%', once: true } })

      gsap.utils.toArray(q('.bt-rv')).forEach(n => gsap.from(n, { y: 50, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: n, start: 'top 90%', once: true } }))
      gsap.utils.toArray(q('.bt-h')).forEach(h => gsap.from(h.querySelectorAll('.bt-line > span'), { yPercent: 110, duration: 1.2, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%', once: true } }))
    }, el)
    return () => ctx.revert()
  }, [])

  /* gate ochilishi: nurlar supuriladi, chaqnaydi, kontentga sho'ng'iydi */
  const begin = () => {
    if (opening) return
    music.play()
    if (reduceMotion()) { setOpen(true); return }
    setOpening(true)
    const q = gsap.utils.selector(gate.current)
    const main = heroRef.current
    gsap.timeline({ onComplete: () => { gsap.set(main, { clearProps: 'transform,opacity,transformOrigin' }); setOpen(true); setOpening(false) } })
      .to(boost, { current: 16, duration: 1.15, ease: 'power2.in' }, 0)
      .to(q('.bt-beams'), { rotate: 70, opacity: 1, duration: 1.3, ease: 'power2.in' }, 0)
      .to(q('.bt-gate-btn'), { scale: .94, duration: .12, yoyo: true, repeat: 1 }, 0)
      .to(q('.bt-gate-inner'), { scale: 1.12, opacity: 0, duration: .8, ease: 'power2.in' }, .15)
      .to(q('.bt-gate-ph'), { scale: 2.4, duration: 1.4, ease: 'power3.in' }, .05)
      .to(q('.bt-flash'), { opacity: 1, duration: .28, ease: 'power2.in' }, 1.02)
      .set(main, { transformOrigin: `50% ${innerHeight / 2}px`, scale: 1.18, opacity: 0 }, 0)
      .set(q('.bt-gate-ph, .bt-glints, .bt-beams, .bt-gate-scrim, .bt-gate-inner'), { autoAlpha: 0 }, 1.3)
      .set(gate.current, { backgroundColor: 'transparent' }, 1.3)
      .to(main, { scale: 1, opacity: 1, duration: 1.3, ease: 'expo.out' }, 1.3)
      .to(q('.bt-flash'), { opacity: 0, duration: 1, ease: 'power2.out' }, 1.32)
      .call(() => heroTl.current?.play(0), null, 1.35)
  }

  const yearStr = String(date.year)
  return (
    <div ref={root} className={`invite t-bitiruv ${open ? 'is-open' : ''}`}>
      <Grain opacity={0.07} />

      {!open && (
        <div ref={gate} className="bt-gate">
          <div className="bt-gate-ph"><Photo src={inv.cover} w={1800} eager alt="" /></div>
          <div className="bt-beams" aria-hidden="true" />
          <Glints boost={boost} />
          <div className="bt-gate-scrim" aria-hidden="true" />
          <div className="bt-gate-inner">
            <p className="bt-mono">{school} · {inv.hosts.split(',').slice(1).join(',').trim() || inv.eventLabel} presents</p>
            <h1 className="bt-gate-title">
              <span className="bt-line"><span className="bt-chrome bt-fit bt-sheen-auto" data-max=".2" data-maxd=".3">PROM</span></span>
              <span className="bt-line"><span className="bt-chrome bt-fit bt-sheen-auto" data-max=".2" data-maxd=".3">{yearStr}</span></span>
            </h1>
            <p className="bt-mono bt-gate-sub">{inv.eventLabel} · {date.dd}.{date.mm}.{date.year} · {date.time}</p>
            <button type="button" className="bt-gate-btn" data-open onClick={begin}>
              <span>Kechani boshlash</span>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </button>
          </div>
          <div className="bt-flash" aria-hidden="true" />
        </div>
      )}

      {music.has && (
        <button type="button" className={`bt-music ${music.playing ? 'on' : ''}`} onClick={music.toggle}
          aria-label={music.playing ? "Musiqani to'xtatish" : 'Musiqani yoqish'}>
          <span className="bt-music-ball" aria-hidden="true" />
          <span className="bt-music-l">{music.playing ? 'Musiqa' : 'Ovoz'}</span>
        </button>
      )}

      <main className="bt-main">
        {/* HERO */}
        <header ref={heroRef} className="bt-hero">
          <div className="bt-hero-ph"><Photo src={g[1] || inv.cover} w={1800} eager alt="Osmonga otilgan bitiruv shlyapalari" /></div>
          <div className="bt-hero-scrim" aria-hidden="true" />
          <div className="bt-hero-top bt-mono">
            <span>{school}</span>
            <span>{seat !== 'VIP' ? `${seat.slice(0, -1)}-"${seat.slice(-1)}" sinf` : inv.hosts}</span>
            <span>Class of {yearStr}</span>
          </div>
          <p className="bt-hero-year" aria-hidden="true">{yearStr.slice(2)}</p>
          <div className="bt-hero-body">
            <h1 className="bt-hero-title" aria-label={inv.eventLabel}>
              {words.map((w, i) => <span key={w + i} className="bt-line"><span className="bt-chrome bt-fit" data-max=".16" data-maxd=".22">{w}</span></span>)}
            </h1>
            <p className="bt-hero-names" key={nameKey}>{inv.names.join(' & ')}</p>
            <dl className="bt-hero-meta">
              <div><dt>Maktab</dt><dd>{school}</dd></div>
              <div><dt>Sana</dt><dd>{date.dd}.{date.mm}.{date.year}</dd></div>
              <div><dt>Boshlanish</dt><dd>{date.time}</dd></div>
              <div><dt>Dress code</dt><dd>{inv.extra?.dressCode || 'Kechki'}</dd></div>
            </dl>
          </div>
        </header>

        {/* SALOM */}
        <section className="bt-greet">
          <figure className="bt-greet-ph"><Photo src={g[0]} w={1200} alt="Bitiruvchilar shlyapalarini otmoqda" /></figure>
          <div className="bt-greet-copy">
            <p className="bt-kicker bt-rv">{inv.greeting}</p>
            <ScrubText text={inv.message} className="bt-message" />
            <p className="bt-sign bt-rv"><i className="bt-rule" aria-hidden="true" />{inv.hosts}</p>
          </div>
        </section>

        {/* BIZNING YILLAR */}
        <section className="bt-years">
          <div className="bt-years-ph"><Photo src={g[0]} w={1800} alt="" /></div>
          <div className="bt-years-scrim" aria-hidden="true" />
          <div className="bt-years-in">
            <p className="bt-kicker bt-rv">Bizning yillar</p>
            <h2 className="bt-h"><span className="bt-line"><span><Chrome>{years} yil.</Chrome></span></span><span className="bt-line"><span><Chrome>Bir sinf.</Chrome></span></span></h2>
            <ul className="bt-stats">
              <li className="bt-stat"><i className="bt-rule" aria-hidden="true" /><span className="bt-stat-n"><Odometer value={String(years)} /></span><span className="bt-stat-l">yil bir maktab{' '}<br />yo'lagida</span></li>
              <li className="bt-stat"><i className="bt-rule" aria-hidden="true" /><span className="bt-stat-n"><span className="bt-tilde">~</span><Odometer value={String(days)} /></span><span className="bt-stat-l">kun — qo'ng'iroqdan{' '}<br />qo'ng'iroqqacha</span></li>
              <li className="bt-stat"><i className="bt-rule" aria-hidden="true" /><span className="bt-stat-n"><Odometer value={lessons.toLocaleString('ru-RU').replace(/\s/g, ' ')} /><span className="bt-tilde">+</span></span><span className="bt-stat-l">dars, nazorat ishi{' '}<br />va tanaffus</span></li>
              <li className="bt-stat"><i className="bt-rule" aria-hidden="true" /><span className="bt-stat-n"><Odometer value="1" /></span><span className="bt-stat-l">unutilmas{' '}<br />kecha</span></li>
            </ul>
          </div>
        </section>

        {/* SANA + COUNTDOWN */}
        <section className="bt-when">
          <p className="bt-kicker bt-rv">{date.weekday} · soat {date.time}</p>
          <p className="bt-date" aria-label={date.full}><span className="bt-chrome bt-fit" data-max=".3" data-maxd=".42">{date.dd}.{date.mm}</span></p>
          <p className="bt-mono bt-when-y bt-rv">{date.month} {date.year} — {venueShort}</p>
          {inv.features.countdown && (
            <div className="bt-rv bt-when-clock">
              <p className="bt-mono bt-when-lbl">Kechagacha qoldi</p>
              <ChromeClock datetime={inv.datetime} />
            </div>
          )}
          <div className="bt-rv bt-when-cal"><CalendarButton inv={inv} /></div>
        </section>

        {/* LINEUP */}
        {inv.program?.length > 0 && (
          <section className="bt-lineup">
            <figure className="bt-lu-ph"><Photo src={g[2]} w={1200} alt="Disko sharlar" /><figcaption className="bt-mono">Diskoteka · {date.dd}.{date.mm}</figcaption></figure>
            <div className="bt-lu-body">
              <p className="bt-kicker bt-rv">Kecha dasturi</p>
              <h2 className="bt-h"><span className="bt-line"><span><Chrome>Lineup</Chrome></span></span></h2>
              <ol className="bt-lu-list">
                {inv.program.map((p, i) => (
                  <li key={i} className="bt-lu-row">
                    <i className="bt-rule" aria-hidden="true" />
                    <span className="bt-lu-sweep" aria-hidden="true" />
                    <span className="bt-lu-n">{String(i + 1).padStart(2, '0')}</span>
                    <time>{p.time}</time>
                    <b>{p.title}</b>
                    {p.note && <span className="bt-lu-note">{p.note}</span>}
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        {/* DRESS CODE */}
        {inv.extra?.dressCode && (
          <section className="bt-dress">
            <div className="bt-dress-stage">
              <div ref={tilt} className="bt-dress-card">
                <Photo src={g[3]} w={1000} alt="Smokingdagi yigit" />
                <span className="bt-dress-shine" aria-hidden="true" />
                <span className="bt-dress-frame" aria-hidden="true" />
                <div className="bt-dress-txt">
                  <span className="bt-mono">Dress code</span>
                  <b className="bt-chrome">{inv.extra.dressCode}</b>
                </div>
              </div>
            </div>
            <div className="bt-dress-notes">
              <p className="bt-kicker bt-rv">Kecha libosi</p>
              <h2 className="bt-h bt-h-sm"><span className="bt-line"><span>Kecha</span></span><span className="bt-line"><span><Chrome>libosi</Chrome></span></span></h2>
              {isBlackTie ? (
                <dl className="bt-dress-list bt-rv">
                  <div><dt>Yigitlar</dt><dd>Qora smoking yoki to'q kostyum, oq ko'ylak, kapalak galstuk</dd></div>
                  <div><dt>Qizlar</dt><dd>Uzun kechki libos, nafis aksessuarlar</dd></div>
                  <div><dt>Ranglar</dt><dd className="bt-swatches"><span className="s1">Qora</span><span className="s2">Kumush</span><span className="s3">Shampan</span></dd></div>
                </dl>
              ) : (
                <p className="bt-lead bt-rv">Kecha uslubi: <b>{inv.extra.dressCode}</b>. Suratlarda eng zo'r ko'rinishga tayyorlan!</p>
              )}
            </div>
          </section>
        )}

        {/* MANZIL */}
        <section className="bt-venue">
          <figure className="bt-venue-ph">
            <Photo src={g[5]} w={1200} alt="Toshkent, tungi soat minorasi" />
            <figcaption className="bt-mono">{inv.venue.address.split(',')[0]} · {inv.venue.lat?.toFixed(2)}°N {inv.venue.lng?.toFixed(2)}°E</figcaption>
          </figure>
          <div className="bt-venue-body">
            <p className="bt-kicker bt-rv">Manzil</p>
            <h2 className="bt-h bt-h-sm"><span className="bt-line"><span><Chrome>{venueShort}</Chrome></span></span></h2>
            <p className="bt-lead bt-rv">{inv.venue.address}</p>
            <div className="bt-rv"><MapCard inv={inv} /></div>
          </div>
        </section>

        {/* RSVP — Bitiruv chiptasi */}
        {inv.features.rsvp && (
          <section className="bt-rsvp-sec">
            <div className="bt-rsvp-head">
              <p className="bt-kicker bt-rv">Ro'yxatdan o'tish</p>
              <h2 className="bt-h"><span className="bt-line"><span><Chrome>Bitiruv</Chrome></span></span><span className="bt-line"><span><Chrome>chiptasi</Chrome></span></span></h2>
              <p className="bt-lead bt-rv">Javobingizni tasdiqlang — so'ng qirqimni perforatsiya bo'ylab yirtib oling.</p>
            </div>
            <div className="bt-rv"><BoardingPass inv={inv} date={date} seat={seat} flight={flight} school={school} /></div>
          </section>
        )}

        {/* TILAKLAR */}
        {inv.features.wishes && (
          <section className="bt-wishes">
            <div>
              <p className="bt-kicker bt-rv">Yilnoma</p>
              <h2 className="bt-h bt-h-sm"><span className="bt-line"><span>Sinfdoshlarga</span></span><span className="bt-line"><span><Chrome>bir so'z</Chrome></span></span></h2>
              <p className="bt-lead bt-rv">Kartalarni suring va o'z tilagingizni qoldiring.</p>
            </div>
            <div className="bt-rv"><WishStack inv={inv} initial={inv.demo ? SAMPLE_WISHES : []} /></div>
          </section>
        )}

        {/* YAKUN */}
        <section className="bt-end">
          <div className="bt-end-ph"><Photo src={g[4]} w={1800} alt="Tungi shahar chiroqlari" /></div>
          <div className="bt-end-scrim" aria-hidden="true" />
          <div className="bt-end-in">
            <p className="bt-mono bt-end-k">{inv.names.join(' & ')}</p>
            <p className="bt-end-t">
              <span className="bt-end-line"><span><Chrome>Kelajak</Chrome></span></span>
              <span className="bt-end-line"><span><Chrome>shu kechadan</Chrome></span></span>
              <span className="bt-end-line"><span><Chrome>boshlanadi</Chrome></span></span>
            </p>
            <p className="bt-mono bt-end-m">{date.dd}.{date.mm}.{date.year} · {date.time} · {venueShort}</p>
          </div>
        </section>
        <InviteCredit inv={inv} className="bt-credit" />
      </main>
    </div>
  )
}
