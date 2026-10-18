import { useEffect, useRef, useState } from 'react'
import './muhr.css'
import { formatDate, MONTHS } from '../lib/date.js'
import { PHOTOS, SAMPLE_WISHES } from '../data/invitations.js'
import {
  CalendarButton, GoldText, Grain, InviteCredit, MapCard, Photo, Rsvp, ScrubText, WishStack,
  gfonts, gsap, img, reduceMotion, ScrollTrigger, SplitText, useFonts, useGateState, useIso, useMusic, useSmoothScroll,
} from '../components/fx.jsx'

/*
 * Muhr — "letterpress stationery suite".
 * Gate: real envelope photo; flap lifts in 3D, the card slides out of the pocket and grows into the hero card.
 * Signature: pinned "suite" — stationery cards dealt / fanned out one by one while scrolling.
 */

const FONTS = gfonts(
  'Bodoni+Moda:ital,opsz,wght@0,6..96,400..700;1,6..96,400..700',
  'Pinyon+Script',
  'Jost:wght@300;400;500',
)

const ROMAN = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]
const roman = (n) => { let s = ''; for (const [v, r] of ROMAN) while (n >= v) { s += r; n -= v } return s }

/** "2026-11-21T18:00" dan `days` kun oldingi sana: "11-noyabr" */
function daysBefore(local, days) {
  const [y, m, d] = local.split('T')[0].split('-').map(Number)
  const t = new Date(Date.UTC(y, m - 1, d - days))
  return `${t.getUTCDate()}-${MONTHS[t.getUTCMonth()]}`
}

/** Torn deckle edge as a cheap polygon mask (no SVG filters, so scaling stays smooth). */
function deckleMask(seed = 7) {
  let a = seed
  const r = () => { a = (a * 16807) % 2147483647; return a / 2147483647 }
  const W = 400, H = 560, st = 3.2, j = () => 0.6 + r() * 2.6
  const p = []
  for (let x = 0; x <= W; x += st) p.push([x, j()])
  for (let y = st; y <= H; y += st) p.push([W - j(), y])
  for (let x = W - st; x >= 0; x -= st) p.push([x, H - j()])
  for (let y = H - st; y > 0; y -= st) p.push([j(), y])
  const d = 'M' + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L') + 'Z'
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${W} ${H}' preserveAspectRatio='none'><path d='${d}' fill='white'/></svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}
const DECKLE = deckleMask(7)

function left(target) {
  const ms = Math.max(0, target - Date.now())
  return { done: ms === 0, d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60 }
}

/* Engraved serif countdown */
function Clock({ datetime }) {
  const [y, mo, d] = datetime.split('T')[0].split('-').map(Number)
  const [hh, mm] = (datetime.split('T')[1] || '00:00').split(':').map(Number)
  const target = Date.UTC(y, mo - 1, d, hh - 5, mm)
  const [t, setT] = useState(() => left(target))
  useEffect(() => { const id = setInterval(() => setT(left(target)), 1000); return () => clearInterval(id) }, [target])
  if (t.done) return <p className="mu-clock-done">Tantana bo'lib o'tdi. Tashrifingiz uchun rahmat!</p>
  const units = [[t.d, 'kun'], [t.h, 'soat'], [t.m, 'daqiqa'], [t.s, 'soniya']]
  return (
    <div className="mu-clock" role="timer" aria-label={`${t.d} kun ${t.h} soat ${t.m} daqiqa qoldi`}>
      {units.map(([v, l]) => (
        <div className="mu-clock-u" key={l}>
          <b>{String(v).padStart(2, '0')}</b>
          <span>{l}</span>
        </div>
      ))}
    </div>
  )
}

/* Wax seal music toggle */
function SealToggle({ music, initials }) {
  if (!music.has) return null
  return (
    <button type="button" className={`mu-music ${music.playing ? 'on' : ''}`} onClick={music.toggle}
      aria-label={music.playing ? "Musiqani to'xtatish" : 'Musiqani yoqish'}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <defs>
          <radialGradient id="muWax" cx="36%" cy="30%" r="80%">
            <stop offset="0" stopColor="#b2404f" />
            <stop offset=".5" stopColor="#7a1e2c" />
            <stop offset="1" stopColor="#4a0f19" />
          </radialGradient>
          <path id="muRing" d="M50 50 m-41 0 a41 41 0 1 1 82 0 a41 41 0 1 1 -82 0" />
        </defs>
        <g className="mu-music-txt">
          <text><textPath href="#muRing" startOffset="0">MUSIQA · MUSIQA · MUSIQA · MUSIQA · </textPath></text>
        </g>
        <path className="mu-music-wax" fill="url(#muWax)"
          d="M50 17c6 0 8 4 13 5s10 0 13 5-1 9 1 14 6 7 5 13-6 7-7 12 2 10-2 14-9 2-13 5-6 6-11 6-7-4-12-5-10 0-13-5 1-9-1-14-6-7-5-13 6-7 7-12-2-10 2-14 9-2 13-5 6-6 11-6z" />
        <circle cx="50" cy="50" r="22" fill="none" stroke="rgba(255,220,210,.28)" strokeWidth="1.2" />
        <circle cx="50" cy="50" r="19" fill="none" stroke="rgba(40,0,8,.35)" strokeWidth="1" />
        <text x="50" y="57" textAnchor="middle" className="mu-music-ini">{initials}</text>
      </svg>
    </button>
  )
}

/* "Save the date": mumli muhrni bosib sindirasiz — ostidan sana chiqadi */
function SealDate({ f, romanDate, initials }) {
  const ref = useRef(null)
  const [broken, setBroken] = useState(false)
  const crack = () => {
    if (broken) return
    setBroken(true)
    const el = ref.current
    if (!el || reduceMotion()) return
    const q = gsap.utils.selector(el)
    gsap.timeline()
      .to(q('.mu-sd-wax'), { scale: 1.06, duration: 0.12, ease: 'power1.out' })
      .to(q('.mu-sd-wax'), { scale: 1, duration: 0.08 })
      .to(q('.mu-sd-half.l'), { xPercent: -62, yPercent: 26, rotation: -28, autoAlpha: 0, duration: 1.1, ease: 'power3.in' }, '+=0.05')
      .to(q('.mu-sd-half.r'), { xPercent: 62, yPercent: 34, rotation: 24, autoAlpha: 0, duration: 1.1, ease: 'power3.in' }, '<')
      .to(q('.mu-sd-crumb'), { x: (i) => (i % 2 ? 1 : -1) * (40 + i * 14), y: (i) => 60 + i * 22, rotation: (i) => i * 70, autoAlpha: 0, duration: 1, ease: 'power2.in', stagger: 0.02 }, '<')
      .from(q('.mu-sd-reveal > *'), { y: 26, autoAlpha: 0, duration: 1, ease: 'power3.out', stagger: 0.1 }, '-=0.6')
  }
  return (
    <section ref={ref} className={`mu-sec mu-sd ${broken ? 'is-broken' : ''}`} aria-label="Sanani saqlab qo'ying">
      <span className="mu-kicker mu-rv">Save the date</span>
      <h2 className="mu-h2 mu-rv">Sanani <em>saqlang</em></h2>
      <div className="mu-sd-card mu-paper mu-deckle mu-rv">
        <div className="mu-sd-reveal" aria-live="polite">
          <p className="mu-sd-wd">{f.weekday}</p>
          <p className="mu-sd-day">{f.day}</p>
          <p className="mu-sd-my">{f.month} · {f.year}</p>
          <span className="mu-rule short"><i /></span>
          <p className="mu-sd-roman">{romanDate}</p>
          <p className="mu-sd-time">soat {f.time} da</p>
        </div>
        <button type="button" className="mu-sd-wax" onClick={crack} aria-label="Muhrni sindirib, sanani ko'rish" disabled={broken}>
          {[0, 1].map(i => (
            <svg key={i} className={`mu-sd-half ${i ? 'r' : 'l'}`} viewBox="0 0 100 100" aria-hidden="true">
              <defs>
                <radialGradient id={`muSdWax${i}`} cx="36%" cy="30%" r="80%">
                  <stop offset="0" stopColor="#b2404f" /><stop offset=".55" stopColor="#7a1e2c" /><stop offset="1" stopColor="#4a0f19" />
                </radialGradient>
              </defs>
              <path fill={`url(#muSdWax${i})`} d="M50 6c7 0 9 5 15 6s12-1 15 5-2 11 1 16 8 8 7 15-7 8-8 14 2 12-3 16-11 2-15 6-7 7-12 7-8-5-14-6-12 1-15-5 1-11-1-16-8-8-7-15 7-8 8-14-2-12 3-16 11-2 15-6 7-7 12-7z" />
              <circle cx="50" cy="50" r="27" fill="none" stroke="rgba(255,220,210,.3)" strokeWidth="1.4" />
              <circle cx="50" cy="50" r="23" fill="none" stroke="rgba(40,0,8,.35)" strokeWidth="1.2" />
              <text x="50" y="58" textAnchor="middle" className="mu-sd-ini">{initials}</text>
            </svg>
          ))}
          {[0, 1, 2, 3, 4].map(i => <i key={i} className="mu-sd-crumb" style={{ '--i': i }} />)}
          <span className="mu-sd-tap">Muhrni bosing</span>
        </button>
      </div>
    </section>
  )
}

export default function Muhr({ inv, preview = false, embed = false }) {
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
  const initials = inv.names.map(n => n.trim()[0] || '').join('')
  const namesKey = inv.names.join('|')
  const romanDate = `${roman(f.day)} · ${roman(Number(f.mm))} · ${roman(f.year)}`
  const g = inv.gallery || []
  const linen = g[0] || PHOTOS.whiteSilk
  const peony = inv.cover || g[1]
  const candles = g[2] || inv.cover
  const bouquet = g[3] || inv.cover
  const stamp = g[4] || inv.cover
  const envelopes = g[5] || inv.cover
  const features = inv.features || {}
  const rsvpOn = features.rsvp !== false
  const suiteCount = rsvpOn ? 4 : 3
  const rsvpBy = daysBefore(inv.datetime, 10)

  const vars = {
    '--mu-paper': `url(${img(PHOTOS.parchment, 1000)})`,
    '--mu-linen': `url(${img(linen, 1600)})`,
    '--mu-foil': `url(${img(PHOTOS.goldFoil, 1200)})`,
    '--mu-deckle': DECKLE,
  }

  /* ---------------- gate ---------------- */
  const openGate = () => {
    if (busy.current) return
    busy.current = true
    music.play()
    const el = gate.current
    if (!el || reduceMotion()) { setOpen(true); setGateOn(false); return }
    const q = gsap.utils.selector(el)
    const card = q('.mu-g-card')[0]
    const H = innerHeight
    const ch = card.offsetHeight, k = 0.6
    const y0 = (k * ch) / 2 + H * 0.08
    const y1 = H * 0.13 - H / 2 + (k * ch) / 2
    gsap.set(card, { y: y0, scale: k, autoAlpha: 1 })
    const tl = gsap.timeline({ defaults: { ease: 'power3.inOut' } })
    tl.to(q('.mu-g-seal'), { scale: 0.7, autoAlpha: 0, duration: 0.5, ease: 'power2.in' }, 0)
      .to(q('.mu-g-hint, .mu-g-top, .mu-g-addr'), { autoAlpha: 0, y: 12, duration: 0.5, stagger: 0.05 }, 0)
      .to(q('.mu-g-flap'), { rotationX: 176, duration: 1.15, ease: 'power2.inOut' }, 0.25)
      .to(q('.mu-g-crease'), { autoAlpha: 0, duration: 0.3 }, 0.25)
      .to(q('.mu-g-flapdim'), { opacity: 0.55, duration: 0.6, ease: 'power1.in' }, 0.25)
      .set(q('.mu-g-flap'), { autoAlpha: 0 }, 1.42)
      .fromTo(q('.mu-g-cast'), { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0.3)
      .to(q('.mu-g-cast'), { opacity: 0, duration: 0.5 }, 0.9)
      .to(card, { y: y1, duration: 1.0, ease: 'power3.out' }, 1.05)
      .to(q('.mu-g-env'), { yPercent: 105, rotation: 2.2, duration: 0.95, ease: 'power3.in' }, 1.6)
      .to(card, { y: 0, scale: 1, duration: 1.05, ease: 'power3.inOut' }, 2.05)
      .to(q('.mu-g-mini'), { autoAlpha: 0, duration: 0.45 }, 2.05)
      .call(() => setOpen(true), null, 2.95)
      .to(el, { autoAlpha: 0, duration: 0.55, ease: 'power1.out', onComplete: () => setGateOn(false) }, 3.0)
  }

  /* ---------------- hero intro (runs on open + when names change) ---------------- */
  useIso(() => {
    const el = root.current
    if (!open || !el) return
    if (reduceMotion()) return
    const ctx = gsap.context(() => {
      const split = SplitText.create('.mu-name', { type: 'chars', charsClass: 'mu-ch fx-gold' })
      const tl = gsap.timeline({ delay: preview ? 0.2 : 0.05 })
      tl.from('.mu-hc .mu-rule i', { scaleX: 0, duration: 1.2, ease: 'power3.inOut', stagger: 0.08 }, 0)
        .from('.mu-mono > *', { y: 14, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08 }, 0.1)
        .from('.mu-hc .mu-fade', { y: 16, autoAlpha: 0, duration: 1, ease: 'power3.out', stagger: 0.08 }, 0.2)
        .from(split.chars, { yPercent: 105, rotate: 4, duration: 1.1, ease: 'power4.out', stagger: 0.035 }, 0.3)
        .from('.mu-amp', { scale: 0.6, autoAlpha: 0, duration: 1.2, ease: 'power3.out' }, 0.7)
        .from('.mu-print', { autoAlpha: 0, yPercent: 14, duration: 1.6, ease: 'power3.out', stagger: 0.12 }, 0.3)
      return () => split.revert()
    }, el)
    return () => ctx.revert()
  }, [open, namesKey])

  /* ---------------- scroll choreography ---------------- */
  useIso(() => {
    const el = root.current
    if (!el || reduceMotion()) return
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()

      // hero card recedes as you scroll away
      gsap.to('.mu-hc', { yPercent: -6, scale: 0.94, ease: 'none', scrollTrigger: { trigger: '.mu-hero', start: 'top top', end: 'bottom top', scrub: true } })
      gsap.utils.toArray('.mu-print').forEach((p, i) => {
        gsap.to(p, { y: i % 2 ? -160 : -90, ease: 'none', scrollTrigger: { trigger: '.mu-hero', start: 'top top', end: 'bottom top', scrub: true } })
      })

      // letter photo — clip reveal
      gsap.fromTo('.mu-lt-photo', { clipPath: 'inset(18% 12% 18% 12%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
        scrollTrigger: { trigger: '.mu-lt-photo', start: 'top 90%', end: 'center 50%', scrub: true },
      })
      gsap.fromTo('.mu-lt-photo img', { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.mu-lt-photo', start: 'top bottom', end: 'bottom top', scrub: true } })

      // bouquet interlude
      gsap.fromTo('.mu-il-frame', { clipPath: 'inset(14% 9% 14% 9%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
        scrollTrigger: { trigger: '.mu-il', start: 'top 85%', end: 'top 10%', scrub: true },
      })
      gsap.fromTo('.mu-il-frame img', { yPercent: -8, scale: 1.15 }, { yPercent: 8, scale: 1.02, ease: 'none', scrollTrigger: { trigger: '.mu-il', start: 'top bottom', end: 'bottom top', scrub: true } })
      gsap.from('.mu-il-cap > *', { y: 40, autoAlpha: 0, stagger: 0.12, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.mu-il', start: 'top 40%', once: true } })

      // the suite — pinned, cards dealt one by one
      const cards = gsap.utils.toArray('.mu-sc')
      const n = cards.length
      const rot = [-2.5, 1.8, -1.2, 2.2, -3, 1.4]
      gsap.set(cards, { rotation: (i) => rot[i % rot.length], zIndex: (i) => n - i })

      mm.add('(max-width: 899px)', () => {
        const tl = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          scrollTrigger: { trigger: '.mu-suite', start: 'top top', end: () => `+=${(n - 1) * innerHeight * 0.85}`, pin: '.mu-st', scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true },
        })
        tl.to({}, { duration: 0.35 })
        cards.slice(0, -1).forEach((c, i) => {
          const dir = i % 2 ? 1 : -1
          tl.to(c, { scale: 1.035, y: -10, duration: 0.25, ease: 'power1.out' })
            .to(c, { x: () => dir * innerWidth * 1.1, y: -innerHeight * 0.08, rotation: dir * 16, duration: 1, ease: 'power2.in' })
            .to(cards[i + 1], { rotation: 0, duration: 0.6, ease: 'power2.out' }, '<0.5')
            .to('.mu-st-count b', { innerText: i + 2, snap: { innerText: 1 }, duration: 0.01 }, '<')
            .to({}, { duration: 0.45 })
        })
        tl.to('.mu-vellum', { yPercent: -12, duration: 0.6 }, '-=0.4')
      })

      mm.add('(min-width: 900px)', () => {
        // final spread, left to right: top cards around the peony print in the middle
        const mid = Math.floor((n - 1) / 2)
        const order = cards.slice(0, -1); order.splice(mid, 0, cards[n - 1])
        const slots = cards.map(c => order.indexOf(c) - (n - 1) / 2)
        const tl = gsap.timeline({
          defaults: { ease: 'power3.inOut' },
          scrollTrigger: { trigger: '.mu-suite', start: 'top top', end: () => `+=${n * innerHeight * 0.6}`, pin: '.mu-st', scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true },
        })
        const sp = () => Math.min(270, (innerWidth - 380) / 4)
        tl.to({}, { duration: 0.3 })
        cards.forEach((c, i) => {
          const s = slots[i]
          tl.to(c, {
            x: () => s * sp(), y: () => Math.abs(s) * 22 - 10, rotation: s * 2.8, duration: 1,
          }, i ? '-=0.55' : undefined)
            .to('.mu-st-count b', { innerText: Math.min(i + 1, n), snap: { innerText: 1 }, duration: 0.01 }, '<0.5')
        })
        tl.to({}, { duration: 0.4 })
      })

      // section reveals
      gsap.utils.toArray('.mu-rv').forEach((n2) => {
        gsap.from(n2, { y: 44, autoAlpha: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: n2, start: 'top 88%', once: true } })
      })
      gsap.utils.toArray('.mu-sec .mu-rule i').forEach((r) => {
        gsap.from(r, { scaleX: 0, duration: 1.4, ease: 'power3.inOut', scrollTrigger: { trigger: r, start: 'top 90%', once: true } })
      })

      // ending — candlelight
      gsap.fromTo('.mu-end-bg img', { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.mu-end', start: 'top bottom', end: 'bottom bottom', scrub: true } })
      gsap.from('.mu-end-in > *', { y: 50, autoAlpha: 0, stagger: 0.15, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: '.mu-end', start: 'top 45%', once: true } })
    }, el)
    return () => ctx.revert()
  }, [])

  useEffect(() => { if (open) requestAnimationFrame(() => ScrollTrigger.refresh()) }, [open])

  const toReply = () => document.getElementById('mu-reply')?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  return (
    <div ref={root} className={`invite t-muhr ${open ? 'is-open' : ''}`} style={vars}>
      {/* SVG patterns for the engraved map */}
      <svg className="mu-defs" width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <pattern id="muHatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="4" stroke="#2a1a17" strokeWidth=".7" strokeOpacity=".45" />
          </pattern>
          <pattern id="muWaves" width="10" height="5" patternUnits="userSpaceOnUse">
            <path d="M0 3 Q2.5 1 5 3 T10 3" fill="none" stroke="#2a1a17" strokeWidth=".5" strokeOpacity=".4" />
          </pattern>
        </defs>
      </svg>

      {/* ============ GATE ============ */}
      {gateOn && (
        <div ref={gate} className="mu-g" onClick={openGate} role="dialog" aria-label="Taklifnoma konverti">
          <div className="mu-g-linen" aria-hidden="true" />
          <div className="mu-g-env mu-g-back" aria-hidden="true">
            <div className="mu-g-liner"><span className="mu-g-cast" /></div>
          </div>
          <div className="mu-g-card mu-geo mu-dk-wrap" aria-hidden="true">
            <div className="mu-paper mu-deckle">
              <div className="mu-g-mini">
                <span className="mu-g-mini-mono">{a?.[0]}<em>&amp;</em>{b?.[0] || ''}</span>
                <span className="mu-g-mini-t">Taklifnoma</span>
              </div>
            </div>
          </div>
          <div className="mu-g-env mu-g-front" aria-hidden="true">
            <div className="mu-g-pocket"><Photo src={inv.cover} w={1600} eager /></div>
            <svg className="mu-g-crease" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <polyline points="0,0 50,46 100,0" />
            </svg>
            <div className="mu-g-flap">
              <div className="mu-g-face"><div className="mu-g-tri"><Photo src={inv.cover} w={1600} eager /><span className="mu-g-flapdim" /></div></div>
              <div className="mu-g-face back"><div className="mu-g-tri liner" /></div>
            </div>
          </div>
          <p className="mu-g-top">{romanDate}</p>
          <button type="button" className="mu-g-seal" data-open onClick={(e) => { e.stopPropagation(); openGate() }} aria-label="Taklifnomani ochish">
            <span className="mu-g-ring" /><span className="mu-g-ring r2" /><span className="mu-g-ring r3" />
            <span className="mu-g-ini">{initials}</span>
          </button>
          <p className="mu-g-hint">Muhrni bosing</p>
          <div className="mu-g-addr">
            <span className="mu-script">{inv.greeting || 'Qadrdonimiz'}</span>
            <small>{inv.names.join(' & ')} · {inv.eventLabel}</small>
          </div>
        </div>
      )}

      {/* ============ HERO — the main card ============ */}
      <section className="mu-hero" aria-label="Taklifnoma">
        <div className="mu-print p1 mu-paperprint" aria-hidden="true"><Photo src={peony} w={800} /></div>
        <div className="mu-print p2 mu-paperprint" aria-hidden="true"><Photo src={stamp} w={800} /></div>
        <div className="mu-print p3" aria-hidden="true"><Photo src={PHOTOS.whiteSilk} w={900} /></div>
        <div className="mu-hc mu-geo mu-dk-wrap">
          <div className="mu-paper mu-deckle mu-hc-in">
            <div className="mu-mono" aria-hidden="true">
              <span className="mu-rule"><i /></span>
              <span className="mu-mono-l">{a?.[0]}<em>&amp;</em>{b?.[0] || ''}</span>
              <span className="mu-rule"><i /></span>
            </div>
            <p className="mu-hosts mu-fade">{inv.hosts}</p>
            <p className="mu-it mu-fade">{b ? 'farzandlari' : 'aziz farzandi'}</p>
            <h1 className="mu-names" key={namesKey}>
              <GoldText className="mu-name">{a}</GoldText>
              {b && <span className="mu-amp mu-script">&amp;</span>}
              {b && <GoldText className="mu-name">{b}</GoldText>}
            </h1>
            <p className="mu-it mu-fade mu-invites">{inv.eventLabel.toLowerCase()} munosabati bilan<br />sizni tantanaga taklif qiladi</p>
            <div className="mu-hc-date mu-fade">
              <span className="mu-rule short"><i /></span>
              <p className="mu-roman">{romanDate}</p>
              <p className="mu-uz">{f.weekday}, {f.day}-{f.month} {f.year} · soat {f.time}</p>
              <p className="mu-venue-s">{inv.venue.name}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ============ LETTER ============ */}
      <section className="mu-sec mu-letter">
        <div className="mu-lt-text">
          <p className="mu-script mu-lt-greet mu-rv">{inv.greeting || 'Qadrdonimiz'},</p>
          <ScrubText text={inv.message} className="mu-lt-msg" />
          <div className="mu-lt-sign mu-rv">
            <span className="mu-rule short"><i /></span>
            <small>Hurmat bilan,</small>
            <b>{inv.hosts}</b>
          </div>
        </div>
        <figure className="mu-lt-fig">
          <div className="mu-lt-photo"><Photo src={stamp} w={1100} alt="Konvertga muhr bosilmoqda" /></div>
          <figcaption className="mu-rv">Har bir taklifnoma — qo'lda muhrlangan</figcaption>
        </figure>
      </section>

      {/* ============ INTERLUDE ============ */}
      <section className="mu-il" aria-label="Kelin guldastasi">
        <div className="mu-il-frame"><Photo src={bouquet} w={1800} alt="" /></div>
        <div className="mu-il-cap">
          <span className="mu-script">bir umrga</span>
          <p>Ikki qalb — bir oila</p>
        </div>
      </section>

      {/* ============ THE SUITE (pinned) ============ */}
      <section className="mu-suite" aria-label="Taklifnoma to'plami">
        <div className="mu-st">
          <header className="mu-st-head">
            <span className="mu-kicker">Taklifnoma to'plami</span>
            <h2>Kecha <em>tafsilotlari</em></h2>
            <span className="mu-st-count" aria-hidden="true"><b>1</b> / {suiteCount}</span>
          </header>
          <div className="mu-st-table">
            {/* 1 — details */}
            <article className="mu-sc mu-dk-wrap">
              <div className="mu-paper mu-deckle mu-sc-in mu-sc-details">
                <span className="mu-kicker">Tafsilotlar</span>
                <span className="mu-rule short"><i /></span>
                <p className="mu-sc-wd">{f.weekday}</p>
                <p className="mu-sc-day">{f.day}</p>
                <p className="mu-sc-my">{f.month} · {f.year}</p>
                <p className="mu-sc-time">soat {f.time} da</p>
                <span className="mu-rule short"><i /></span>
                <p className="mu-sc-venue">{inv.venue.name}</p>
                <p className="mu-sc-addr">{inv.venue.address}</p>
              </div>
            </article>
            {/* 2 — duo (blessing) card */}
            <article className="mu-sc">
              <div className="mu-paper mu-sc-in mu-sc-duo mu-edge">
                <span className="mu-kicker">Oq duo</span>
                <span className="mu-script mu-sc-duo-s">duo</span>
                <p className="mu-sc-duo-v">«Ilohim, ikki qalbni bir umrga baxtli qil, xonadonlarini mehr va baraka bilan to‘ldir.»</p>
                <span className="mu-rule short"><i /></span>
                <p className="mu-sc-duo-n">Duolaringiz — biz uchun eng qimmat sovg‘a</p>
              </div>
            </article>
            {/* 3 — reply card (faqat javoblar yoqilgan bo'lsa) */}
            {rsvpOn && <article className="mu-sc">
              <div className="mu-paper mu-sc-in mu-sc-reply mu-gilt">
                <span className="mu-kicker">Javob kartasi</span>
                <p className="mu-sc-reply-t">Iltimos, javobingizni<br /><em>{rsvpBy}gacha</em> bildiring</p>
                <div className="mu-sc-lines" aria-hidden="true">
                  <span>Ism</span><span>Mehmonlar soni</span>
                </div>
                <p className="mu-sc-boxes" aria-hidden="true"><i /> Mamnuniyat bilan kelaman<br /><i /> Afsuski, kela olmayman</p>
                <button type="button" className="mu-btn" onClick={toReply}>Javob berish</button>
              </div>
            </article>}
            {/* 5 — peony print + vellum */}
            <article className="mu-sc mu-sc-peony">
              <div className="mu-sc-in mu-sc-photo">
                <Photo src={peony} w={900} alt="Oq pion guli" />
                <div className="mu-vellum">
                  <span className="mu-script">{a}{b ? ` & ${b}` : ''}</span>
                  <p>{romanDate}</p>
                </div>
              </div>
            </article>
          </div>
          <p className="mu-st-hint" aria-hidden="true">Varaqlash uchun pastga suring</p>
        </div>
      </section>

      {/* ============ SAVE THE DATE — sindiriladigan muhr ============ */}
      <SealDate f={f} romanDate={romanDate} initials={initials} />

      {/* ============ COUNTDOWN ============ */}
      {features.countdown !== false && (
        <section className="mu-sec mu-count">
          <span className="mu-kicker mu-rv">To'yimizgacha</span>
          <h2 className="mu-h2 mu-rv">Qolgan <em>vaqt</em></h2>
          <div className="mu-rv"><Clock datetime={inv.datetime} /></div>
          <span className="mu-rule"><i /></span>
          <p className="mu-count-d mu-rv">{f.weekday}, {f.day}-{f.month} · soat {f.time}</p>
          <div className="mu-rv"><CalendarButton inv={inv} className="mu-cal" /></div>
        </section>
      )}

      {/* ============ VENUE ============ */}
      <section className="mu-sec mu-venue">
        <div className="mu-venue-head mu-rv">
          <span className="mu-kicker">Manzil</span>
          <h2 className="mu-h2">{inv.venue.name}</h2>
          <p>{inv.venue.address}</p>
        </div>
        <div className="mu-venue-plate mu-rv">
          <MapCard inv={inv} className="mu-map" />
        </div>
      </section>

      {/* ============ RSVP — reply card ============ */}
      {rsvpOn && (
        <section className="mu-sec mu-rsvp" id="mu-reply">
          <div className="mu-rsvp-photo" aria-hidden="true"><Photo src={envelopes} w={1400} /></div>
          <div className="mu-rsvp-card mu-paper mu-gilt mu-rv">
            <span className="mu-kicker">Javob kartasi</span>
            <h2 className="mu-h2">Kelasizmi?</h2>
            <p className="mu-rsvp-sub">Iltimos, <em>{rsvpBy}gacha</em> javob bering</p>
            <Rsvp inv={inv} confettiColors={['#7a1e2c', '#c8a45a', '#f7f2e9', '#2a1a17']} className="mu-rsvp-form" />
          </div>
        </section>
      )}

      {/* ============ WISHES — guest book ============ */}
      {features.wishes !== false && (
        <section className="mu-sec mu-book">
          <div className="mu-book-head mu-rv">
            <span className="mu-script">tilaklar</span>
            <h2 className="mu-h2">Mehmonlar <em>kitobi</em></h2>
            <p>Yosh oilaga ezgu so'zlaringizni qoldiring</p>
          </div>
          <div className="mu-book-page mu-paper mu-rv">
            <WishStack inv={inv} initial={inv.demo ? SAMPLE_WISHES : []} className="mu-wishes" />
          </div>
        </section>
      )}

      {/* ============ ENDING — candlelight ============ */}
      <section className="mu-end">
        <div className="mu-end-bg" aria-hidden="true"><Photo src={candles} w={2000} /></div>
        <div className="mu-end-in">
          <p className="mu-kicker light">Sizni intizorlik bilan kutamiz</p>
          <GoldText as="p" className="mu-end-names">{a}{b && <><br /><span className="mu-end-amp">&amp;</span> {b}</>}</GoldText>
          <p className="mu-end-date">{romanDate}</p>
        </div>
      </section>

      <InviteCredit inv={inv} className="mu-credit" />
      <SealToggle music={music} initials={initials} />
      <Grain opacity={0.05} />
    </div>
  )
}
