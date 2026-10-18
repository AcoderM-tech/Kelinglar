import { useEffect, useMemo, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import './konfetti.css'
import { formatDate, toInstant } from '../lib/date.js'
import { SAMPLE_WISHES } from '../data/invitations.js'
import {
  CalendarButton, Grain, InviteCredit, MapCard, Photo, Rsvp, ScrubText, WishStack,
  gfonts, gsap, img, reduceMotion, ScrollTrigger, SplitText, useFonts, useGateState, useIso, useMusic, useSmoothScroll,
} from '../components/fx.jsx'

/* KONFETTI — tug'ilgan kun uchun "neon party poster".
   Qora + qaynoq to'q sariq + elektr lilak + krem. Anton (ulkan afisha harflari), Space Grotesk, Space Mono.
   Imzo: haqiqiy tort surati ustidagi shamlarni bittalab bosib o'chirish, so'ng konfetti va "Tilak qildingizmi?". */

const C = { black: '#111111', orange: '#ff5a1f', lilac: '#b69cff', cream: '#f6f2ea' }
const PARTY = [C.orange, C.lilac, C.cream, '#ffd23f']

/* matnni bir qatorda konteyner kengligiga sig'diradi (har qanday uzunlikdagi ism uchun) */
function useFit(ref, max = () => 9999, deps = []) {
  useIso(() => {
    const el = ref.current
    if (!el) return
    const fit = () => {
      const p = el.parentElement
      const cs = getComputedStyle(p)
      const cw = p.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
      el.style.fontSize = '100px'
      const w = el.scrollWidth || 1
      el.style.fontSize = `${Math.max(12, Math.min(max(), (100 * cw) / w))}px`
    }
    fit()
    const ro = new ResizeObserver(fit); ro.observe(el.parentElement)
    const f = document.fonts
    f?.addEventListener?.('loadingdone', fit)
    f?.ready.then(fit)
    return () => { ro.disconnect(); f?.removeEventListener?.('loadingdone', fit) }
  }, deps)
}

const Burst = ({ className = '' }) => (
  <svg viewBox="0 0 40 40" className={`kf-burst ${className}`} aria-hidden="true">
    <path d="M20 0l3 13.5 11-7.5-7.5 11L40 20l-13.5 3 7.5 11-11-7.5L20 40l-3-13.5-11 7.5 7.5-11L0 20l13.5-3L6 6l11 7.5z" />
  </svg>
)

function Tape({ items, className = '', reverse = false }) {
  const seq = items.flatMap((t, i) => [<span key={`t${i}`}>{t}</span>, <Burst key={`b${i}`} />])
  return (
    <div className={`kf-tape ${className}`} aria-hidden="true">
      <div className={`kf-tape-track ${reverse ? 'rev' : ''}`}>
        <div className="kf-tape-seq">{seq}</div>
        <div className="kf-tape-seq">{seq}</div>
      </div>
    </div>
  )
}

/* deterministik shtrix-kod */
function Barcode({ seed, n = 46, className = '' }) {
  const bars = useMemo(() => {
    let a = [...seed].reduce((s, ch) => (s * 31 + ch.charCodeAt(0)) % 2147483647, 7) || 7
    let x = 0
    return Array.from({ length: n }, () => {
      a = (a * 16807) % 2147483647
      const w = 1 + (a % 4), gap = 1 + ((a >> 3) % 3)
      const r = { x, w }; x += w + gap; return r
    })
  }, [seed, n])
  const W = bars[bars.length - 1].x + bars[bars.length - 1].w
  return (
    <svg viewBox={`0 0 ${W} 40`} preserveAspectRatio="none" className={`kf-barcode ${className}`} aria-hidden="true">
      {bars.map((b, i) => <rect key={i} x={b.x} y="0" width={b.w} height="40" />)}
    </svg>
  )
}

/* ---------------------------------------------------------------- */
/* countdown: ulkan Anton raqamlari                                  */
/* ---------------------------------------------------------------- */
function remain(target) {
  const ms = Math.max(0, target - Date.now())
  return { done: ms === 0, d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60 }
}
const Digits = ({ s }) => (
  <span className="kf-digits" aria-hidden="true">
    {s.split('').map((c, i) => <span className="kf-dg" key={i}><span key={c} className="kf-dg-in">{c}</span></span>)}
  </span>
)
function Countdown({ datetime }) {
  const target = toInstant(datetime).getTime()
  const [t, setT] = useState(() => remain(target))
  useEffect(() => { const id = setInterval(() => setT(remain(target)), 1000); return () => clearInterval(id) }, [target])
  if (t.done) return <p className="kf-cd-done">Bayram bo'lib o'tdi — kelganingiz uchun rahmat!</p>
  const p2 = v => String(v).padStart(2, '0')
  return (
    <div className="kf-cd" role="timer" aria-label={`${t.d} kun ${t.h} soat ${t.m} daqiqa qoldi`}>
      <div className="kf-cd-days"><Digits s={p2(t.d)} /><span className="kf-cd-l">kun<br />qoldi</span></div>
      <div className="kf-cd-row">
        {[[t.h, 'soat'], [t.m, 'daqiqa'], [t.s, 'soniya']].map(([v, l]) => (
          <div className="kf-cd-u" key={l}><Digits s={p2(v)} /><span className="kf-cd-l">{l}</span></div>
        ))}
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- */
/* imzo: shamlarni o'chiring                                        */
/* ---------------------------------------------------------------- */
const CANDLES = [
  { x: 31, y: 0, h: 74, c: C.orange, d: .82 },
  { x: 40.5, y: -9, h: 92, c: C.lilac, d: 1.07 },
  { x: 50, y: -3, h: 104, c: C.cream, d: .93 },
  { x: 59.5, y: -10, h: 88, c: C.orange, d: 1.18 },
  { x: 69, y: 1, h: 78, c: C.lilac, d: .88 },
]
const SMOKE = ['M10 120 C 2 100, 20 86, 10 66 S 2 30, 14 0', 'M12 120 C 22 104, 4 84, 14 64 S 24 26, 8 2']

function Cake({ photo }) {
  const stage = useRef(null), msg = useRef(null)
  const [lit, setLit] = useState(() => CANDLES.map(() => true))
  const [wish, setWish] = useState(false)
  const count = lit.filter(Boolean).length

  const celebrate = () => {
    setWish(true)
    navigator.vibrate?.([20, 40, 30])
    if (reduceMotion() || !stage.current) return
    const r = stage.current.getBoundingClientRect()
    const y = Math.min(.9, Math.max(.1, (r.top + r.height * .55) / innerHeight))
    confetti({ particleCount: 150, spread: 110, startVelocity: 50, origin: { x: .5, y }, colors: PARTY, scalar: 1.15, ticks: 280 })
    setTimeout(() => confetti({ particleCount: 90, angle: 62, spread: 70, startVelocity: 60, origin: { x: 0, y: y + .1 }, colors: PARTY, ticks: 260 }), 220)
    setTimeout(() => confetti({ particleCount: 90, angle: 118, spread: 70, startVelocity: 60, origin: { x: 1, y: y + .1 }, colors: PARTY, ticks: 260 }), 380)
  }

  const blow = (i, e) => {
    if (!lit[i]) return
    const el = e.currentTarget
    navigator.vibrate?.(12)
    const next = lit.map((v, k) => (k === i ? false : v))
    setLit(next)
    if (!reduceMotion()) {
      gsap.fromTo(el.querySelectorAll('.kf-smoke path'),
        { opacity: .85, y: 0, x: 0, strokeDashoffset: 130 },
        { opacity: 0, y: -60, x: () => gsap.utils.random(-10, 10), strokeDashoffset: 0, duration: 2.6, stagger: .18, ease: 'power1.out' })
    }
    if (next.every(v => !v)) setTimeout(celebrate, 700)
  }

  useEffect(() => {
    if (!wish || !msg.current || reduceMotion()) return
    const tl = gsap.timeline()
    tl.fromTo(msg.current.querySelectorAll('.kf-wish-l > span'), { yPercent: 110, rotate: 6 }, { yPercent: 0, rotate: 0, duration: .9, stagger: .09, ease: 'expo.out' })
      .fromTo(msg.current.querySelectorAll('.kf-wish-sub, .kf-relight'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .6, stagger: .1 }, '-=.4')
    return () => tl.kill()
  }, [wish])

  return (
    <div ref={stage} className={`kf-cake ${wish ? 'wished' : ''}`} style={{ '--lit': count / CANDLES.length }}>
      <Photo src={photo} w={1400} className="kf-cake-ph" alt="Tort" />
      <div className="kf-cake-dim" aria-hidden="true" />
      <div className="kf-cake-warm" aria-hidden="true" />
      <div className="kf-candles">
        {CANDLES.map((c, i) => (
          <button key={i} type="button" className={`kf-candle ${lit[i] ? '' : 'out'}`} onClick={(e) => blow(i, e)}
            style={{ left: `${c.x}%`, '--h': `${c.h}px`, '--c': c.c, '--d': `${c.d}s`, '--y': `${c.y}px` }}
            aria-label={lit[i] ? `${i + 1}-shamni o'chirish` : `${i + 1}-sham o'chgan`} disabled={!lit[i]}>
            <span className="kf-flame-glow" aria-hidden="true" />
            <span className="kf-flame" aria-hidden="true"><i /></span>
            <span className="kf-wick" aria-hidden="true" />
            <span className="kf-stick" aria-hidden="true" />
            <svg className="kf-smoke" viewBox="0 0 24 120" aria-hidden="true">{SMOKE.map((d, k) => <path key={k} d={d} />)}</svg>
          </button>
        ))}
      </div>
      <div className="kf-cake-hud" aria-live="polite">
        <span>{count > 0 ? `${count} / ${CANDLES.length} sham yonib turibdi` : 'Hammasi o\'chdi!'}</span>
        <span className="kf-cake-dots" aria-hidden="true">{lit.map((v, i) => <i key={i} className={v ? 'on' : ''} />)}</span>
      </div>
      {wish && (
        <div ref={msg} className="kf-wish" role="status">
          <p className="kf-wish-t"><span className="kf-wish-l"><span>Tilak</span></span><span className="kf-wish-l"><span>qildingizmi?</span></span></p>
          <p className="kf-wish-sub">Endi u albatta amalga oshadi. Bayramda ko'rishamiz!</p>
          <button type="button" className="kf-relight" onClick={() => { setWish(false); setLit(CANDLES.map(() => true)) }}>Shamlarni qayta yoqish</button>
        </div>
      )}
    </div>
  )
}

/* ---------------------------------------------------------------- */
/* VIP chipta: javobdan keyin qirqimini yirtib olish                 */
/* ---------------------------------------------------------------- */
/* Tilaklar bankasi: qog'ozcha olinadi, ichidan kechaning "bashorati" chiqadi (ma'lumot talab qilmaydi) */
const FORTUNES = [
  "Bugun raqs maydonining yulduzi — siz!",
  "Tortning eng katta bo'lagi sizga tegadi.",
  "Kechaning eng zo'r suratida aynan siz bo'lasiz.",
  "Shu kecha yangi do'st orttirasiz.",
  "DJ aynan sizning sevimli qo'shig'ingizni qo'yadi.",
  "Ko'zingizni yumib tilak qiling — u albatta amalga oshadi.",
  "Bu yil ko'proq sayohat va ko'proq kulgi kutyapti.",
  "Siz kelsangiz, bayram ikki barobar quvnoqroq bo'ladi.",
  "Eng birinchi tost sizdan bo'ladi — tayyorlaning!",
  "Bugun bir sir ochiladi. Faqat yaxshi sir.",
]
const SLIP_C = [C.orange, C.lilac, C.cream, '#ffd23f']

function WishJar({ seed = '' }) {
  const [pick, setPick] = useState(null)
  const [seen, setSeen] = useState([])
  const card = useRef(null)
  // qog'ozchalar bankaning tubiga qatlam-qatlam to'planadi
  const slips = useMemo(() => {
    let h = 7; for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0
    const rnd = () => ((h = (h * 1103515245 + 12345) >>> 0) / 4294967296)
    return Array.from({ length: 24 }, (_, i) => {
      const row = Math.floor(i / 5), col = i % 5
      return { x: 6 + col * 17 + rnd() * 8, y: 86 - row * 8 + rnd() * 5, r: Math.round(rnd() * 160 - 80), c: SLIP_C[(i + row) % 4] }
    })
  }, [seed])
  const draw = (e) => {
    const left = FORTUNES.map((_, i) => i).filter(i => !seen.includes(i))
    const pool = left.length ? left : FORTUNES.map((_, i) => i)
    const i = pool[Math.floor(Math.random() * pool.length)]
    setPick(i)
    setSeen(s => (left.length ? [...s, i] : [i]))
    const r = e.currentTarget.getBoundingClientRect()
    if (!reduceMotion()) {
      confetti({ particleCount: 36, spread: 70, startVelocity: 28, scalar: .7, origin: { x: (r.left + r.width / 2) / innerWidth, y: r.top / innerHeight }, colors: PARTY })
      requestAnimationFrame(() => card.current && gsap.fromTo(card.current, { y: 90, rotate: -14, scale: .6, opacity: 0 }, { y: 0, rotate: -3, scale: 1, opacity: 1, duration: .8, ease: 'back.out(1.8)' }))
    }
  }
  return (
    <div className="kf-jar-wrap">
      <div className="kf-jar" aria-hidden="true">
        <span className="kf-jar-lid" />
        <div className="kf-jar-glass">
          {slips.map((s, i) => <i key={i} className="kf-jar-slip" style={{ left: `${s.x}%`, top: `${s.y}%`, rotate: `${s.r}deg`, background: s.c }} />)}
          <span className="kf-jar-shine" />
        </div>
        <span className="kf-jar-label">Wish<br />jar</span>
      </div>
      <div className="kf-jar-side">
        {pick != null ? (
          <p ref={card} key={pick + '-' + seen.length} className="kf-jar-card" role="status">
            <small>№ {String(pick + 1).padStart(2, '0')} · bashorat</small>
            {FORTUNES[pick]}
          </p>
        ) : (
          <p className="kf-jar-card empty"><small>Hali ochilmadi</small>Bankada {FORTUNES.length} ta qog'ozcha bor.</p>
        )}
        <button type="button" className="kf-jar-btn" onClick={draw}>{pick == null ? "Qog'oz olish" : 'Yana bittasi'}</button>
        <p className="kf-jar-count">{seen.length} / {FORTUNES.length} ochildi</p>
      </div>
    </div>
  )
}

function Ticket({ inv, date, age }) {
  const main = useRef(null), stub = useRef(null), drag = useRef(null)
  const key = `kelinglar:${inv.slug}`
  const readYes = () => { try { return JSON.parse(localStorage.getItem(`${key}:rsvp`))?.answer === 'yes' } catch { return false } }
  const [confirmed, setConfirmed] = useState(readYes)
  const [torn, setTorn] = useState(() => { try { return readYes() && localStorage.getItem(`${key}:kf-torn`) === '1' } catch { return false } })

  useEffect(() => {
    const el = main.current
    const check = () => setConfirmed(!!el.querySelector('.fx-rsvp-done') && readYes())
    check()
    const mo = new MutationObserver(check); mo.observe(el, { childList: true, subtree: true })
    return () => mo.disconnect()
  }, []) // eslint-disable-line

  useEffect(() => {
    if (confirmed || !torn) return
    setTorn(false)
    try { localStorage.removeItem(`${key}:kf-torn`) } catch { /* */ }
  }, [confirmed]) // eslint-disable-line

  useEffect(() => {
    if (!confirmed || torn || !stub.current || reduceMotion()) return
    const tw = gsap.fromTo(stub.current, { rotation: 0 }, { rotation: 1.6, duration: .12, repeat: 5, yoyo: true, delay: 1.2, ease: 'sine.inOut', repeatDelay: 0 })
    return () => tw.kill()
  }, [confirmed, torn])

  const desk = () => matchMedia('(min-width: 900px)').matches
  const down = (e) => {
    if (!confirmed || torn) return
    drag.current = { x: e.clientX, y: e.clientY, pull: 0 }
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* */ }
  }
  const move = (e) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x, dy = e.clientY - d.y
    const D = desk()
    const pull = Math.max(0, D ? dx : dy), cross = D ? dy : dx
    d.pull = pull
    if (D) gsap.set(stub.current, { x: pull, y: cross * .2, rotation: pull * .05 + cross * .03 })
    else gsap.set(stub.current, { y: pull, x: cross * .2, rotation: -pull * .05 - cross * .03 })
    if (pull > 110) tear(D)
  }
  const up = () => {
    const d = drag.current
    if (!d) return
    drag.current = null
    gsap.to(stub.current, { x: 0, y: 0, rotation: 0, duration: .8, ease: 'elastic.out(1, .45)' })
  }
  const tear = (D) => {
    drag.current = null
    navigator.vibrate?.(30)
    const done = () => { setTorn(true); try { localStorage.setItem(`${key}:kf-torn`, '1') } catch { /* */ } }
    if (reduceMotion()) { done(); return }
    gsap.timeline({ onComplete: done })
      .to(stub.current, D
        ? { x: '+=180', y: innerHeight * .9, rotation: 48, duration: 1.2, ease: 'power2.in' }
        : { y: innerHeight * .95, x: '-=50', rotation: -34, duration: 1.15, ease: 'power2.in' })
      .to(stub.current, { opacity: 0, duration: .3 }, .85)
  }

  const no = String(age || 1).padStart(4, '0')
  return (
    <div className={`kf-ticket ${confirmed ? 'can-tear' : ''} ${torn ? 'torn' : ''}`}>
      <div ref={main} className="kf-tk-main">
        <div className="kf-tk-head">
          <span className="kf-tk-vip">VIP</span>
          <span>Admit one · № {no}</span>
        </div>
        <p className="kf-tk-title">{inv.names.join(' & ')}{age ? <em> {age}</em> : null}</p>
        <dl className="kf-tk-grid">
          <div><dt>Sana</dt><dd>{date.dd}.{date.mm}.{String(date.year).slice(2)}</dd></div>
          <div><dt>Eshik</dt><dd>{date.time}</dd></div>
          <div><dt>Joy</dt><dd>{inv.venue.name.replace(/["“”]/g, '').split(',')[0]}</dd></div>
          <div><dt>{age ? 'Yosh' : 'Kayf'}</dt><dd>{age || 'Party'}</dd></div>
        </dl>
        <Rsvp inv={inv} confettiColors={PARTY} className="kf-rsvp" />
        {torn && <p className="kf-tk-stamp" role="status">Tasdiqlandi ✓</p>}
      </div>
      {!torn ? (
        <div ref={stub} className="kf-tk-stub" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          <div className="kf-tk-stub-in">
            <span className="kf-tk-stub-k">Kirish · {date.dd}.{date.mm}</span>
            <Barcode seed={inv.slug + no} />
            <span className="kf-tk-stub-n">№ {no} — {inv.names[0]}</span>
          </div>
          {confirmed && <span className="kf-tk-hint" aria-live="polite"><b>Chiptani yirting</b> — qirqimni torting</span>}
        </div>
      ) : (
        <p className="kf-tk-after">Chipta faollashdi. Eshikda ismingizni ayting — ro'yxatdasiz!</p>
      )}
    </div>
  )
}

/* ---------------------------------------------------------------- */
export default function Konfetti({ inv, preview = false, embed = false }) {
  useFonts(gfonts('Anton', 'Space+Grotesk:wght@400;500;600;700', 'Space+Mono:wght@400;700'))
  const root = useRef(null), gate = useRef(null), heroTl = useRef(null)
  const nameRef = useRef(null), heyRef = useRef(null), endRef = useRef(null), gateName = useRef(null)
  const [open, setOpen] = useGateState(preview)
  const [opening, setOpening] = useState(false)
  const [still] = useState(() => reduceMotion())
  const music = useMusic(inv.music, embed)
  useSmoothScroll(open && !embed)

  const date = formatDate(inv.datetime)
  const g = inv.gallery || []
  const age = inv.extra?.age
  const name = inv.names.join(' & ')
  const nameKey = inv.names.join('|')
  const venueShort = inv.venue.name.replace(/["“”]/g, '').split(',')[0]
  const confettiBg = { '--kf-fill': `url(${img(g[0] || inv.cover, 1400)})` }

  useFit(nameRef, () => innerHeight * (innerWidth >= 900 ? .36 : .26), [nameKey])
  useFit(gateName, () => innerHeight * (innerWidth >= 900 ? .34 : .2), [nameKey])
  useFit(heyRef, () => innerHeight * .4, [inv.greeting])
  useFit(endRef, () => 400, [])

  /* hero intro (gate ochilganda o'ynaydi) */
  useIso(() => {
    const el = root.current
    if (reduceMotion()) return
    const q = gsap.utils.selector(el)
    const split = new SplitText(nameRef.current, { type: 'chars', mask: 'chars' })
    const tl = gsap.timeline({ paused: true })
    tl.from(split.chars, { yPercent: 115, rotate: 8, duration: 1.1, stagger: .06, ease: 'expo.out' }, 0)
      .from(q('.kf-hero-age'), { scale: 2.4, rotate: -24, opacity: 0, duration: 1, ease: 'expo.out' }, .25)
      .from(q('.kf-hero .kf-tape.t1'), { xPercent: -60, opacity: 0, duration: 1.1, ease: 'expo.out' }, .3)
      .from(q('.kf-hero .kf-tape.t2'), { xPercent: 60, opacity: 0, duration: 1.1, ease: 'expo.out' }, .4)
      .from(q('.kf-hero-top > *, .kf-hero-meta > *'), { y: 24, opacity: 0, duration: .8, stagger: .06, ease: 'power3.out' }, .5)
      .from(q('.kf-hero-ph'), { scale: 1.25, duration: 2.2, ease: 'expo.out' }, 0)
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
      // hero: harflar va "25" skroll bilan tarqaladi
      gsap.to(q('.kf-hero-age'), { yPercent: -18, rotate: 14, scale: 1.12, ease: 'none', scrollTrigger: { trigger: '.kf-hero', start: 'top top', end: 'bottom top', scrub: true } })
      gsap.to(q('.kf-hero-name'), { yPercent: -40, ease: 'none', scrollTrigger: { trigger: '.kf-hero', start: 'top top', end: 'bottom top', scrub: true } })
      gsap.to(q('.kf-hero-ph img'), { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.kf-hero', start: 'top top', end: 'bottom top', scrub: true } })

      // salom: ulkan HEY! harflari
      gsap.from(q('.kf-hey-big'), { yPercent: 40, opacity: 0, rotate: -6, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.kf-hey', start: 'top 70%', once: true } })
      gsap.fromTo(q('.kf-hey-photo'), { rotate: 9, y: 80 }, { rotate: -4, y: -40, ease: 'none', scrollTrigger: { trigger: '.kf-hey', start: 'top bottom', end: 'bottom top', scrub: true } })
      gsap.from(q('.kf-sticker'), { scale: 0, rotate: -40, duration: .9, ease: 'back.out(2.2)', scrollTrigger: { trigger: '.kf-sticker', start: 'top 90%', once: true } })

      // sana: gorizontal kinetik afisha (pin)
      const track = el.querySelector('.kf-date-track')
      const dist = () => Math.max(0, track.scrollWidth - innerWidth)
      const htl = gsap.timeline({ scrollTrigger: { trigger: '.kf-date', start: 'top top', end: () => `+=${dist() * 1.05}`, scrub: .7, pin: true, invalidateOnRefresh: true, anticipatePin: 1 } })
      htl.to(track, { x: () => -dist(), ease: 'none' }, 0)
        .fromTo(q('.kf-date-bar i'), { scaleX: 0 }, { scaleX: 1, ease: 'none' }, 0)
        .fromTo(q('.kf-date-ph'), { rotate: (i) => (i % 2 ? 10 : -10) }, { rotate: (i) => (i % 2 ? -5 : 5), ease: 'none' }, 0)

      // sham sahnasi
      gsap.from(q('.kf-cake-head .kf-h > span > span'), { yPercent: 110, duration: 1, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: '.kf-cake-sec', start: 'top 72%', once: true } })
      gsap.from(q('.kf-cake'), { clipPath: 'inset(18% 10% 18% 10%)', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.kf-cake', start: 'top 85%', once: true } })

      // tilaklar bankasi
      gsap.fromTo(q('.kf-jar-ph img'), { scale: 1.3 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.kf-jar-sec', start: 'top bottom', end: 'bottom top', scrub: true } })
      gsap.from(q('.kf-jar-slip'), { y: -260, rotate: () => gsap.utils.random(-80, 80), opacity: 0, duration: 1, stagger: .04, ease: 'bounce.out', scrollTrigger: { trigger: '.kf-jar', start: 'top 80%', once: true } })

      // countdown: raqamlar ulkan holda kirib keladi
      gsap.from(q('.kf-cd-days'), { scale: .6, rotate: -8, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.kf-count', start: 'top 70%', once: true } })
      gsap.fromTo(q('.kf-count-ph'), { rotate: -14, y: 120 }, { rotate: 6, y: -60, ease: 'none', scrollTrigger: { trigger: '.kf-count', start: 'top bottom', end: 'bottom top', scrub: true } })

      // umumiy reveal
      gsap.utils.toArray(q('.kf-rv')).forEach(n => gsap.from(n, { y: 60, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: n, start: 'top 90%', once: true } }))
      gsap.utils.toArray(q('.kf-h')).forEach(h => {
        if (h.closest('.kf-cake-head')) return
        gsap.from(h.querySelectorAll(':scope > span > span'), { yPercent: 110, duration: 1, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 85%', once: true } })
      })
      // ending
      gsap.fromTo(q('.kf-end-ph img'), { scale: 1.35 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.kf-end', start: 'top bottom', end: 'bottom bottom', scrub: true } })
      gsap.from(q('.kf-end-big'), { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.kf-end', start: 'top 60%', once: true } })
    }, el)
    return () => ctx.revert()
  }, [])

  /* gate: "Bayramni yoqish" */
  const ignite = (e) => {
    if (opening) return
    music.play()
    if (reduceMotion()) { setOpen(true); return }
    setOpening(true)
    const q = gsap.utils.selector(gate.current)
    const r = e.currentTarget.getBoundingClientRect()
    const origin = { x: (r.left + 30) / innerWidth, y: (r.top + r.height / 2) / innerHeight }
    confetti({ particleCount: 40, spread: 360, startVelocity: 14, gravity: .5, decay: .9, scalar: .5, ticks: 70, origin, colors: ['#fff6d5', '#ffd27a', '#ffffff'], shapes: ['circle'] })
    gsap.timeline({ onComplete: () => { setOpen(true); setOpening(false) } })
      .to(q('.kf-gate-btn'), { scale: .92, duration: .12, yoyo: true, repeat: 1 }, 0)
      .to(q('.kf-flash'), { opacity: 1, scale: 1.6, duration: .32, ease: 'power2.in' }, .15)
      .set(q('.kf-gate-inner'), { autoAlpha: 0 }, .47)
      .to(q('.kf-gate-scrim'), { opacity: .35, duration: .4 }, .47)
      .call(() => {
        confetti({ particleCount: 120, angle: 60, spread: 75, startVelocity: 70, origin: { x: 0, y: .9 }, colors: PARTY, ticks: 300 })
        confetti({ particleCount: 120, angle: 120, spread: 75, startVelocity: 70, origin: { x: 1, y: .9 }, colors: PARTY, ticks: 300 })
      }, null, .55)
      .to(q('.kf-flash'), { opacity: 0, duration: .9, ease: 'power2.out' }, .5)
      .fromTo(q('.kf-gate-age'), { autoAlpha: 0, scale: 3.2, rotate: -18 }, { autoAlpha: 1, scale: 1, rotate: -5, duration: .7, ease: 'expo.out' }, .47)
      .fromTo(gate.current, { x: 0 }, { x: 10, duration: .05, repeat: 7, yoyo: true, ease: 'none', clearProps: 'x' }, .55)
      .fromTo(q('.kf-gate-age-cap'), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: .5 }, .9)
      .to(q('.kf-gate-age'), { scale: 1.08, duration: .9, ease: 'none' }, 1.17)
      .to(gate.current, { clipPath: 'inset(0% 0% 100% 0%)', duration: .9, ease: 'expo.inOut' }, 1.9)
      .to(q('.kf-gate-age-wrap'), { yPercent: -40, duration: .9, ease: 'expo.inOut' }, 1.9)
      .call(() => heroTl.current?.play(0), null, 2.15)
  }

  const tapeA = [inv.eventLabel, `${date.day}-${date.month}`, venueShort, `Soat ${date.time}`]
  const tapeB = [`${inv.names[0]}${age ? ` ${age}` : ''}`, 'Party time', 'Musiqa · Raqs · Tort', 'Tilak qiling']

  return (
    <div ref={root} className={`invite t-konfetti ${open ? 'is-open' : ''} ${still ? 'kf-still' : ''}`} style={confettiBg}>
      <Grain opacity={0.09} />

      {!open && (
        <div ref={gate} className="kf-gate">
          <Photo src={inv.cover} w={1600} eager className="kf-gate-ph" alt="" />
          <div className="kf-gate-scrim" aria-hidden="true" />
          <div className="kf-gate-inner">
            <div className="kf-gate-top"><span>Admit one</span><span>{date.dd}.{date.mm}.{date.year}</span><span>{date.time}</span></div>
            <div className="kf-gate-mid">
              <p className="kf-gate-kicker">{inv.eventLabel} kechasi</p>
              <p className="kf-gate-name"><span ref={gateName} key={nameKey} className="kf-fit">{name}</span></p>
              <p className="kf-gate-lead">Seni bayramga chaqiradi. Chiroqni o'zing yoq.</p>
            </div>
            <div className="kf-gate-bot">
              <button type="button" className="kf-gate-btn" data-open onClick={ignite}>
                <span className="kf-spark" aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <i key={i} style={{ '--a': `${i * 36}deg`, '--dl': `${(i * 0.137) % 0.6}s` }} />)}</span>
                <span>Bayramni yoqish</span>
              </button>
              <p className="kf-gate-hint">Ovozni yoqing · musiqa bilan</p>
            </div>
          </div>
          <div className="kf-gate-age-wrap" aria-hidden="true">
            <p className="kf-gate-age kf-fill">{age || name[0]}</p>
            <p className="kf-gate-age-cap">{age ? 'yosh. bayram boshlandi!' : 'bayram boshlandi!'}</p>
          </div>
          <div className="kf-flash" aria-hidden="true" />
        </div>
      )}

      {music.has && (
        <button type="button" className={`kf-music ${music.playing ? 'on' : ''}`} onClick={music.toggle}
          aria-label={music.playing ? "Musiqani to'xtatish" : 'Musiqani yoqish'}>
          <span className="kf-eq" aria-hidden="true"><i /><i /><i /><i /></span>
          <span className="kf-music-l">{music.playing ? 'On' : 'Off'}</span>
        </button>
      )}

      <main className="kf-main">
        {/* HERO */}
        <header className="kf-hero">
          <div className="kf-hero-ph"><Photo src={inv.cover} w={1800} eager alt="" /></div>
          <div className="kf-hero-scrim" aria-hidden="true" />
          <div className="kf-hero-top">
            <span>{inv.eventLabel}</span>
            <span>Vol. {age || '01'}</span>
            <span>{date.dd}·{date.mm}·{String(date.year).slice(2)}</span>
          </div>
          <h1 className="kf-hero-name" aria-label={`${name}, ${inv.eventLabel}`}>
            <span ref={nameRef} key={nameKey} className="kf-fit">{name}</span>
          </h1>
          {age && <p className="kf-hero-age kf-fill" aria-label={`${age} yosh`}>{age}</p>}
          <Tape items={tapeA} className="t1" />
          <Tape items={tapeB} className="t2" reverse />
          <dl className="kf-hero-meta">
            <div><dt>{date.weekday}</dt><dd>{date.day}-{date.month}</dd></div>
            <div><dt>Soat</dt><dd>{date.time}</dd></div>
            <div><dt>Qayerda</dt><dd>{venueShort}</dd></div>
          </dl>
        </header>

        {/* SALOM */}
        <section className="kf-hey">
          <p className="kf-hey-big"><span ref={heyRef} className="kf-fit">{inv.greeting || 'Hey!'}</span></p>
          <div className="kf-hey-grid">
            <div className="kf-hey-copy">
              <ScrubText text={inv.message} className="kf-hey-msg" />
              <p className="kf-hey-sign kf-rv">— {inv.hosts}</p>
            </div>
            <figure className="kf-hey-photo">
              <span className="kf-tapebit" aria-hidden="true" />
              <Photo src={g[2]} w={900} alt="Sharlar" />
              <figcaption>Fig. 01 — sharlar tayyor</figcaption>
            </figure>
          </div>
          <p className="kf-sticker"><small>{date.dd}.{date.mm}</small>Party!</p>
        </section>

        {/* SANA — gorizontal afisha */}
        <section className="kf-date">
          <div className="kf-date-head">
            <span>Qachon? Qayerda?</span>
            <span className="kf-date-bar" aria-hidden="true"><i /></span>
            <span>Suring →</span>
          </div>
          <div className="kf-date-track">
            <span className="kf-big kf-sm">{date.weekday}</span>
            <span className="kf-big o">{date.day}</span>
            <span className="kf-big">{date.month}</span>
            <figure className="kf-date-ph"><Photo src={g[4]} w={900} alt="" /><figcaption>Sahna chiroqlari</figcaption></figure>
            <span className="kf-big stroke">{date.time}</span>
            <figure className="kf-date-ph p2"><Photo src={g[1]} w={900} alt="" /><figcaption>Konfetti kafolatlangan</figcaption></figure>
            <span className="kf-big l">{venueShort}</span>
            <span className="kf-big kf-sm kf-addr">{inv.venue.name.includes(',') ? inv.venue.name.split(',').slice(1).join(',').trim() : inv.venue.address}</span>
          </div>
        </section>

        {/* IMZO — SHAMLAR */}
        <section className="kf-cake-sec">
          <div className="kf-cake-head">
            <p className="kf-kicker">Imzo lahzasi · interaktiv</p>
            <h2 className="kf-h"><span><span>Shamlarni</span></span><span><span className="o">o'chiring</span></span></h2>
            <p className="kf-lead">Ko'zingizni yuming, tilak qiling va har bir shamni bosib o'chiring.</p>
          </div>
          <Cake photo={g[5] || inv.cover} />
        </section>

        {/* TILAKLAR BANKASI — interaktiv */}
        <section className="kf-jar-sec">
          <div className="kf-jar-ph"><Photo src={g[4]} w={1600} alt="" /></div>
          <div className="kf-jar-in">
            <p className="kf-kicker">{venueShort} · bonus</p>
            <h2 className="kf-h kf-jar-h"><span><span>Tilaklar</span></span><span><span className="o">bankasi</span></span></h2>
            <p className="kf-lead">Bankadan bitta qog'oz oling — bu kecha sizni nima kutayotganini bilib oling.</p>
            <WishJar seed={inv.slug} />
          </div>
        </section>

        {/* COUNTDOWN */}
        {inv.features?.countdown !== false && (
          <section className="kf-count">
            <figure className="kf-count-ph"><Photo src={g[1]} w={800} alt="" /></figure>
            <p className="kf-kicker dark">Bayramgacha</p>
            <Countdown datetime={inv.datetime} />
            <div className="kf-count-cal kf-rv"><CalendarButton inv={inv} /></div>
          </section>
        )}

        {/* MANZIL */}
        <section className="kf-venue">
          <div className="kf-venue-copy">
            <p className="kf-kicker dark">Manzil</p>
            <h2 className="kf-h kf-venue-h"><span><span>{venueShort}</span></span></h2>
            <p className="kf-venue-addr kf-rv">{inv.venue.name}<br />{inv.venue.address}</p>
          </div>
          <div className="kf-rv kf-venue-map"><MapCard inv={inv} /></div>
        </section>

        {/* RSVP — VIP chipta */}
        {inv.features?.rsvp !== false && (
          <section className="kf-rsvp-sec">
            <p className="kf-kicker">Javob bering</p>
            <h2 className="kf-h"><span><span>Ro'yxatga</span></span><span><span className="l">yozilasizmi?</span></span></h2>
            <p className="kf-lead">VIP chiptangizni tasdiqlang — keyin qirqimini yirtib oling.</p>
            <div className="kf-rv"><Ticket inv={inv} date={date} age={age} /></div>
          </section>
        )}

        {/* TILAKLAR */}
        {inv.features?.wishes !== false && (
          <section className="kf-wishes">
            <div className="kf-wishes-head">
              <p className="kf-kicker">Tilaklar devori</p>
              <h2 className="kf-h"><span><span>Bir og'iz</span></span><span><span className="o">tilak</span></span></h2>
              <p className="kf-lead">Kartalarni suring, o'zingiznikini qo'shing.</p>
            </div>
            <div className="kf-rv"><WishStack inv={inv} initial={inv.demo ? SAMPLE_WISHES : []} /></div>
          </section>
        )}

        {/* YAKUN */}
        <section className="kf-end">
          <div className="kf-end-ph"><Photo src={g[3]} w={1800} alt="" /></div>
          <div className="kf-end-scrim" aria-hidden="true" />
          <Tape items={['Ko\'rishguncha', `${date.day}-${date.month}`, `Soat ${date.time}`, venueShort]} className="t3" />
          <div className="kf-end-in">
            <p className="kf-kicker">See you there</p>
            <p className="kf-end-big"><span ref={endRef} className="kf-fit">Ko'rishguncha!</span></p>
            <p className="kf-end-meta">{date.weekday} · {date.full} · {date.time}</p>
            <p className="kf-end-sign">{inv.hosts}</p>
          </div>
        </section>
        <InviteCredit inv={inv} className="kf-credit" />
      </main>
    </div>
  )
}
