import { useEffect, useMemo, useRef, useState } from 'react'
import './pushti.css'
import { formatDate, toInstant } from '../lib/date.js'
import { SAMPLE_WISHES } from '../data/invitations.js'
import {
  CalendarButton, InviteCredit, MapCard, Photo, Rsvp, WishStack,
  gfonts, gsap, ScrollTrigger, SplitText, reduceMotion, useFonts, useGateState, useIso, useMusic, useSmoothScroll, useTilt,
} from '../components/fx.jsx'

/* PUSHTI — Qiz bazmi. Y2K pushti moda kollaji: VIP pass, surib tashlanadigan suratlar, stikerlar. */

const FONTS = gfonts('Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,700;12..96,800', 'Instrument+Serif:ital@0;1')

/* deterministic torn-paper polygon (jagged top & bottom) */
function torn(seed = 1, amp = 2.6) {
  let a = seed * 9301 + 49297
  const r = () => { a = (a * 16807) % 2147483647; return a / 2147483647 }
  const top = [], bot = []
  const n = 22
  for (let i = 0; i <= n; i++) top.push(`${(i / n * 100).toFixed(2)}% ${(r() * amp).toFixed(2)}%`)
  for (let i = n; i >= 0; i--) bot.push(`${(i / n * 100).toFixed(2)}% ${(100 - r() * amp).toFixed(2)}%`)
  return `polygon(${[...top, ...bot].join(',')})`
}
/* pinking-shear zigzag bottom edge */
/* Qat'iy pleylist va qoidalar — foydalanuvchidan hech narsa so'ralmaydi */
const PLAYLIST = [
  { title: 'Kelinchak keldi!', note: 'Kirish · shampan va kulgilar', dur: '3:24' },
  { title: 'Qizlar, raqsga!', note: 'Eng sevimli qo‘shiqlar', dur: '4:08' },
  { title: 'Sovg‘alar vaqti', note: 'Har biri — bitta sir', dur: '2:51' },
  { title: 'Selfi-marafon', note: 'Polaroid va stikerlar', dur: '3:17' },
  { title: 'Tort va tilaklar', note: 'Shamlar, ko‘z yoshlar, quchoqlar', dur: '3:45' },
  { title: 'Oxirgi qo‘shiq — birga', note: 'Hamma davraga!', dur: '4:20' },
]
const RULES = [
  'Telefon faqat selfi uchun',
  'Raqs maydoni bo‘sh qolmaydi',
  'Kelinchakka eng shirin tilak — sizdan',
  'Har bir kulgi rasmga olinadi',
  'Pushti — kechaning rasmiy rangi',
  'Uyga erta ketish — yo‘q!',
]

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

function Marquee({ text, className = '', reverse = false }) {
  const chunk = `${text} ✦ `.repeat(4)
  return (
    <div className={`pu-marquee ${className} ${reverse ? 'rev' : ''}`} aria-hidden="true">
      <div className="pu-marquee-in"><span>{chunk}</span><span>{chunk}</span></div>
    </div>
  )
}

function CircleSticker({ text, center, className = '' }) {
  const id = useMemo(() => `pu-c-${Math.random().toString(36).slice(2, 8)}`, [])
  return (
    <div className={`pu-sticker pu-circle ${className}`} aria-hidden="true">
      <svg viewBox="0 0 200 200" className="pu-circle-rot">
        <defs><path id={id} d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" /></defs>
        <text><textPath href={`#${id}`} startOffset="0">{text}</textPath></text>
      </svg>
      <span className="pu-circle-c">{center}</span>
    </div>
  )
}

function ChromeHeart({ className = '', label = 'XOXO' }) {
  return (
    <div className={`pu-sticker pu-heart ${className}`} aria-hidden="true">
      <svg viewBox="0 0 120 108">
        <defs>
          <linearGradient id="puChrome" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" /><stop offset=".22" stopColor="#a9a9b4" /><stop offset=".4" stopColor="#f7f7fa" />
            <stop offset=".58" stopColor="#6f6f7a" /><stop offset=".76" stopColor="#e4e4ea" /><stop offset="1" stopColor="#8d8d98" />
          </linearGradient>
          <linearGradient id="puChromeEdge" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#55555f" /><stop offset="1" stopColor="#ffffff" /></linearGradient>
        </defs>
        <path d="M60 104C24 80 4 60 4 34 4 16 18 4 34 4c11 0 20 6 26 15C66 10 75 4 86 4c16 0 30 12 30 30 0 26-20 46-56 70z" fill="url(#puChrome)" stroke="url(#puChromeEdge)" strokeWidth="3" />
        <path d="M22 26c3-9 12-14 20-12" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" opacity=".9" />
        <text x="60" y="62" textAnchor="middle">{label}</text>
      </svg>
    </div>
  )
}

/* draggable collage with throw inertia */
function useThrow(scope, enabled) {
  useEffect(() => {
    const host = scope.current
    if (!host || !enabled) return
    const items = [...host.querySelectorAll('[data-drag]')]
    let z = 20
    const offs = items.map((el) => {
      let on = false, sx = 0, sy = 0, ox = 0, oy = 0, x = 0, y = 0, vx = 0, vy = 0, lt = 0, lx = 0, ly = 0, moved = false
      const bounds = () => {
        const W = host.clientWidth, H = host.clientHeight
        const w = el.offsetWidth, h = el.offsetHeight, L = el.offsetLeft, T = el.offsetTop
        return { minX: -L - w * .45, maxX: W - L - w * .55, minY: -T - h * .3, maxY: H - T - h * .6 }
      }
      const down = (e) => {
        if (e.button > 0) return
        on = true; moved = false
        try { el.setPointerCapture(e.pointerId) } catch { /* */ }
        gsap.killTweensOf(el)
        ox = x = gsap.getProperty(el, 'x'); oy = y = gsap.getProperty(el, 'y')
        sx = lx = e.clientX; sy = ly = e.clientY; lt = performance.now(); vx = vy = 0
        el.style.zIndex = ++z
        el.classList.add('is-drag')
        gsap.to(el, { scale: 1.06, duration: .25, ease: 'power2.out' })
      }
      const move = (e) => {
        if (!on) return
        const now = performance.now(), dt = Math.max(1, now - lt)
        vx = vx * .6 + ((e.clientX - lx) / dt) * .4; vy = vy * .6 + ((e.clientY - ly) / dt) * .4
        lx = e.clientX; ly = e.clientY; lt = now
        x = ox + e.clientX - sx; y = oy + e.clientY - sy
        if (Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 4) moved = true
        gsap.set(el, { x, y, rotation: gsap.utils.clamp(-18, 18, vx * 9) })
      }
      const up = () => {
        if (!on) return
        on = false; el.classList.remove('is-drag')
        const b = bounds()
        const tx = gsap.utils.clamp(b.minX, b.maxX, x + vx * 260), ty = gsap.utils.clamp(b.minY, b.maxY, y + vy * 260)
        const spin = gsap.utils.clamp(-25, 25, vx * 14)
        gsap.to(el, { x: tx, y: ty, rotation: moved ? spin * .4 : 0, scale: 1, duration: moved ? 1.15 : .4, ease: 'power3.out' })
      }
      el.addEventListener('pointerdown', down)
      el.addEventListener('pointermove', move)
      el.addEventListener('pointerup', up)
      el.addEventListener('pointercancel', up)
      return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up) }
    })
    return () => offs.forEach(f => f())
  }, [enabled]) // eslint-disable-line
}

export default function Pushti({ inv, preview = false, embed = false }) {
  const root = useRef(null)
  const collage = useRef(null)
  const [open, setOpen] = useGateState(preview)
  const [intro, setIntro] = useState(!!preview)
  const music = useMusic(inv.music, embed)
  const tilt = useTilt(16)
  useSmoothScroll(open && !embed)
  useFonts(FONTS)
  useThrow(collage, intro)

  const date = formatDate(inv.datetime)
  const name = inv.names[0]
  const names = inv.names.join('|')
  const NAME = name.toLocaleUpperCase('uz')
  const POSS = `${NAME}NING`
  const g = inv.gallery?.length ? inv.gallery : [inv.cover]
  const G = (i) => g[i % g.length]
  const f = inv.features || {}
  const ticker = `${name} kelin bo'ladi ✦ ${inv.eventLabel} ✦ ${date.day}-${date.month} ✦ ${inv.venue.name.replace(/"/g, '')}`
  const prog = PLAYLIST
  const endH = (() => { const [h, m] = date.time.split(':').map(Number); const e = (h + (inv.durationHours || 4)) % 24; return `${String(e).padStart(2, '0')}:${String(m).padStart(2, '0')}` })()
  const [track, setTrack] = useState(0)
  const [rules, setRules] = useState({})
  const t = useCountdown(inv.datetime)
  const tornA = useMemo(() => torn(3), []), tornB = useMemo(() => torn(7), []), tornC = useMemo(() => torn(11), [])

  /* ---------------- gate: VIP pass flips and zooms through ---------------- */
  const enter = () => {
    music.play()
    if (reduceMotion()) { setIntro(true); setOpen(true); return }
    const q = gsap.utils.selector(root.current)
    gsap.killTweensOf(q('.pu-enter, .pu-gate-hint, .pu-swing'))
    const swing = q('.pu-swing')[0]
    const r = swing.getBoundingClientRect()
    const k = Math.max(innerWidth / r.width, innerHeight / r.height) * 1.6
    swing.style.animation = 'none'
    gsap.set(q('.pu-tilt'), { rotationX: 0, rotationY: 0 })
    const tl = gsap.timeline({ onComplete: () => setOpen(true) })
    tl.to(q('.pu-enter, .pu-gate-hint'), { opacity: 0, y: 14, duration: .3, ease: 'power2.in' }, 0)
      .to(q('.pu-lanyard'), { yPercent: -120, duration: .7, ease: 'power3.in' }, .05)
      .to(q('.pu-pass'), { rotationY: 180, duration: .85, ease: 'power3.inOut' }, .1)
      .set(q('.pu-pass-front'), { visibility: 'hidden' }, .52)
      .set(q('.pu-pass-back'), { visibility: 'visible' }, .52)
      .to(swing, { rotation: 0, y: () => innerHeight / 2 - (r.top + r.height / 2), duration: .85, ease: 'power3.inOut' }, .1)
      .set(swing, { transformOrigin: '50% 50%' }, .94)
      .to(swing, { scale: k, duration: .85, ease: 'expo.in' }, .95)
      .to(q('.pu-gate-bg'), { opacity: 0, duration: .4 }, 1.2)
      .call(() => setIntro(true), null, 1.45)
      .to(q('.pu-gate'), { opacity: 0, duration: .55, ease: 'power1.out' }, 1.75)
  }

  /* gate intro */
  useIso(() => {
    if (open || reduceMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('.pu-swing', { y: -innerHeight, rotation: 14, duration: 1.4, ease: 'elastic.out(1, .55)', delay: .15 })
      gsap.from('.pu-enter, .pu-gate-hint', { y: 30, opacity: 0, duration: .8, stagger: .08, ease: 'back.out(2)', delay: 1 })
    }, root)
    return () => ctx.revert()
  }, [])

  /* hero intro */
  useIso(() => {
    if (!intro) return
    const el = root.current
    if (reduceMotion()) return
    let split
    const ctx = gsap.context(() => {
      const tl = gsap.timeline()
      split = new SplitText(el.querySelectorAll('.pu-word'), { type: 'chars' })
      tl.from(split.chars, { yPercent: 120, rotation: () => gsap.utils.random(-25, 25), opacity: 0, duration: .9, stagger: .025, ease: 'back.out(1.8)' }, 0)
        .from('.pu-hero [data-drag]', {
          y: () => -innerHeight * .9, x: () => gsap.utils.random(-120, 120), rotation: () => gsap.utils.random(-40, 40),
          duration: 1.1, stagger: .09, ease: 'power3.out', clearProps: 'transform',
        }, .2)
        .from('.pu-hero .pu-sticker', { scale: 0, rotation: -90, duration: .8, stagger: .08, ease: 'back.out(2.4)' }, .9)
        .from('.pu-hero .pu-marquee', { yPercent: 200, duration: .9, stagger: .1, ease: 'power3.out' }, .6)
        .from('.pu-drag-hint', { y: 20, opacity: 0, duration: .6, ease: 'back.out(2)' }, 1.4)
    }, el)
    return () => { ctx.revert(); split?.revert() }
  }, [intro, names])

  /* scroll choreography */
  useIso(() => {
    const el = root.current
    if (!el) return
    const rm = reduceMotion()
    const ctx = gsap.context(() => {
      // playlist play-head
      const pl = el.querySelector('.pu-play')
      if (pl) {
        const n = prog.length
        ScrollTrigger.create({
          trigger: pl, start: rm ? 'top 60%' : 'top top', end: rm ? 'bottom 40%' : '+=140%', pin: !rm && pl.querySelector('.pu-player') ? true : false, scrub: true,
          onUpdate: (s) => {
            const p = s.progress
            pl.style.setProperty('--pu-p', p.toFixed(4))
            setTrack(Math.min(n - 1, Math.floor(p * n * .999)))
          },
        })
      }
      if (rm) return
      gsap.utils.toArray('.pu-rv').forEach(n => {
        gsap.from(n, { y: 60, opacity: 0, rotation: gsap.utils.random(-4, 4), duration: 1, ease: 'back.out(1.4)', scrollTrigger: { trigger: n, start: 'top 88%', once: true } })
      })
      gsap.utils.toArray('.pu-big').forEach((n, i) => {
        gsap.fromTo(n, { xPercent: i % 2 ? -5 : 5 }, { xPercent: i % 2 ? 2 : -2, ease: 'none', scrollTrigger: { trigger: n, start: 'top bottom', end: 'bottom top', scrub: true } })
      })
      const words = el.querySelectorAll('.pu-msg-text .pu-w')
      if (words.length) gsap.fromTo(words, { opacity: .16 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '.pu-msg-text', start: 'top 80%', end: 'bottom 50%', scrub: true } })
      gsap.utils.toArray('.pu-rule').forEach((s, i) => {
        gsap.from(s, { y: 90, scale: .6, rotation: (i % 2 ? 1 : -1) * 22, opacity: 0, duration: .9, ease: 'back.out(1.7)', scrollTrigger: { trigger: s, start: 'top 90%', once: true } })
      })
      gsap.utils.toArray('.pu-num').forEach((n, i) => {
        gsap.from(n, { yPercent: 60, opacity: 0, duration: 1, ease: 'expo.out', delay: i * .08, scrollTrigger: { trigger: '.pu-count', start: 'top 70%', once: true } })
      })
      gsap.utils.toArray('.pu-print').forEach(n => {
        gsap.from(n, { y: 80, rotation: '+=12', opacity: 0, duration: 1.1, ease: 'back.out(1.5)', scrollTrigger: { trigger: n, start: 'top 90%', once: true } })
      })
      gsap.from('.pu-end-line', { yPercent: 100, opacity: 0, duration: 1, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: '.pu-end', start: 'top 70%', once: true } })
    }, el)
    return () => ctx.revert()
  }, [])

  const msgWords = inv.message.split(' ')
  const pass = (
    <div className="pu-swing">
      <div className="pu-lanyard" aria-hidden="true"><span>{`${NAME} ✦ GIRLS NIGHT ✦ `.repeat(8)}</span><i /></div>
      <div className="pu-tilt" ref={tilt}>
        <div className="pu-pass">
          <div className="pu-pass-front">
            <Photo src={inv.cover || G(3)} w={900} eager alt="" className="pu-pass-glitter" />
            <span className="pu-pass-tint" aria-hidden="true" />
            <span className="pu-holo" aria-hidden="true" />
            <span className="pu-slot" aria-hidden="true" />
            <div className="pu-pass-top"><b>VIP PASS</b><span>№ 001</span></div>
            <p className="pu-pass-name" style={{ '--n': NAME.length }}>{NAME}</p>
            <p className="pu-pass-ev"><i>{inv.eventLabel.toLocaleLowerCase('uz')}</i></p>
            <dl className="pu-pass-info">
              <div><dt>Sana</dt><dd>{date.dd}.{date.mm}</dd></div>
              <div><dt>Vaqt</dt><dd>{date.time}</dd></div>
              <div><dt>Joy</dt><dd>{inv.venue.name.replace(/"/g, '')}</dd></div>
            </dl>
            <div className="pu-pass-foot"><span>Kayfiyat: 100%</span><span>Faqat dugonalar</span></div>
          </div>
          <div className="pu-pass-back"><span>Xush</span><span>kelibsiz!</span></div>
        </div>
      </div>
    </div>
  )

  return (
    <div ref={root} className={`invite t-pushti ${open ? 'is-open' : ''} ${intro ? 'pu-intro' : ''}`}>
      {/* ============================ GATE ============================ */}
      {!open && (
        <div className="pu-gate">
          <div className="pu-gate-bg" aria-hidden="true">
            <Marquee text="VIP ✦ QIZ BAZMI ✦ FAQAT DUGONALAR" className="g1" />
            <Marquee text="VIP ✦ QIZ BAZMI ✦ FAQAT DUGONALAR" className="g2" reverse />
            <Marquee text="VIP ✦ QIZ BAZMI ✦ FAQAT DUGONALAR" className="g3" />
          </div>
          {pass}
          <button type="button" className="pu-enter" data-open onClick={enter}>
            <span>Kirish</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" /></svg>
          </button>
          <p className="pu-gate-hint">Pass sizniki — ichkariga marhamat</p>
        </div>
      )}

      {music.has && (
        <button type="button" className={`pu-cd ${music.playing ? 'on' : ''}`} onClick={music.toggle} aria-label={music.playing ? "Musiqani to'xtatish" : 'Musiqani yoqish'}>
          <span className="pu-cd-disc" aria-hidden="true" />
          <span className="pu-cd-state" aria-hidden="true">{music.playing ? '❚❚' : '▶'}</span>
        </button>
      )}

      {/* ============================ HERO COLLAGE ============================ */}
      <header className="pu-hero" ref={collage} style={{ '--n': POSS.length }}>
        <h1 className="pu-type" key={names} aria-label={`${POSS} ${inv.eventLabel}`}>
          <span className="pu-word w1" aria-hidden="true">{POSS}</span>
          <span className="pu-word w2" aria-hidden="true">QIZ</span>
          <span className="pu-word w2 pu-w2-front" aria-hidden="true">QIZ</span>
          <span className="pu-word w3" aria-hidden="true">BAZMI</span>
        </h1>

        <figure className="pu-item pu-polaroid p0" data-drag>
          <span className="pu-tape t1" aria-hidden="true" />
          <div className="pu-pol-ph"><Photo src={inv.cover} w={900} eager alt={`${name}`} /></div>
          <figcaption>bo'lajak kelin ♡</figcaption>
        </figure>
        <figure className="pu-item pu-torn p1" data-drag>
          <div className="pu-torn-ph" style={{ clipPath: tornA }}><Photo src={G(0)} w={700} eager alt="Pushti va oq sharlar" /></div>
          <span className="pu-tape t2" aria-hidden="true" />
        </figure>
        <figure className="pu-item pu-polaroid p2" data-drag>
          <div className="pu-pol-ph"><Photo src={G(4)} w={700} eager alt="Shamli tort" /></div>
          <figcaption>tort — 22:00!</figcaption>
          <span className="pu-tape t3" aria-hidden="true" />
        </figure>
        <figure className="pu-item pu-torn p3" data-drag>
          <div className="pu-torn-ph" style={{ clipPath: tornB }}><Photo src={G(5)} w={600} eager alt="Vazadagi pushti atirgullar" /></div>
        </figure>
        <figure className="pu-item pu-polaroid p4" data-drag>
          <div className="pu-pol-ph"><Photo src={G(1)} w={600} eager alt="Atirgulli qadahlar" /></div>
          <figcaption>cheers ✦</figcaption>
        </figure>

        <CircleSticker className="s1" text={`${inv.eventLabel.toUpperCase()} • ${date.dd}.${date.mm}.${date.year} • ${inv.venue.name.replace(/"/g, '').toUpperCase()} • `} center="♡" />
        <div className="pu-sticker pu-burst s2" aria-hidden="true"><span>{date.day}<small>{date.month.slice(0, 3)}</small></span></div>
        <ChromeHeart className="s3" />
        <p className="pu-drag-hint"><span aria-hidden="true">↔</span> suratlarni surib tashlang</p>

        <Marquee text={ticker} className="pu-band a" />
        <Marquee text="musiqa ✦ raqs ✦ sovg'alar ✦ tort ✦ selfi ✦ kulgi" className="pu-band b" reverse />
      </header>

      {/* ============================ MESSAGE ============================ */}
      <section className="pu-msg">
        <div className="pu-msg-grid">
          <div>
            <p className="pu-greet pu-rv">{inv.greeting}</p>
            <p className="pu-msg-text" aria-label={inv.message}>
              {msgWords.map((w, i) => <span key={i} className={`pu-w ${/kelin|bazm/i.test(w) ? 'hl' : ''}`} aria-hidden="true">{w} </span>)}
            </p>
            <p className="pu-hosts pu-rv">Tashkilotchilar: <b>{inv.hosts}</b></p>
          </div>
          <figure className="pu-print pu-msg-print">
            <div className="pu-torn-ph" style={{ clipPath: tornC }}><Photo src={G(2)} w={900} alt="Shampan qadahlari piramidasi" /></div>
            <span className="pu-tape t1" aria-hidden="true" />
            <CircleSticker className="s4" text="CHEERS • SALUT • OLDIK • " center="✦" />
          </figure>
        </div>
      </section>

      {/* ============================ QIZLAR QOIDALARI ============================ */}
      <section className="pu-rules">
        <h2 className="pu-big pu-lines"><span className="pu-outline">QIZLAR</span><span>QOIDASI</span></h2>
        <p className="pu-rules-sub pu-rv">Bazmga kirishdan oldin <i>imzo chekasiz</i> — har birini bosib tasdiqlang.</p>
        <ol className="pu-rule-list">
          {RULES.map((r, i) => (
            <li key={i}>
              <button type="button" className={`pu-rule c${i % 4} ${rules[i] ? 'on' : ''}`} aria-pressed={!!rules[i]} onClick={() => setRules(x => ({ ...x, [i]: !x[i] }))}>
                <span className="pu-rule-n">{String(i + 1).padStart(2, '0')}</span>
                <span className="pu-rule-t">{r}</span>
                <span className="pu-rule-ok" aria-hidden="true">{rules[i] ? '✓' : ''}</span>
              </button>
            </li>
          ))}
        </ol>
        <p className="pu-rules-done pu-rv" aria-live="polite">{Object.values(rules).filter(Boolean).length === RULES.length ? 'Tabriklaymiz — siz rasman bazm qatnashchisisiz! ♡' : `${Object.values(rules).filter(Boolean).length} / ${RULES.length} qabul qilindi`}</p>
      </section>

      {/* ============================ COUNTDOWN ============================ */}
      {f.countdown !== false && (
        <section className="pu-count">
          <p className="pu-count-k pu-rv"><i>Bazmgacha</i> qoldi</p>
          {t.done ? <p className="pu-count-done">Bazm bo'lib o'tdi — rahmat, dugonalar!</p> : (
            <div className="pu-nums" role="timer" aria-label={`${t.d} kun ${t.h} soat ${t.m} daqiqa qoldi`}>
              <div className="pu-num n-d"><b>{String(t.d).padStart(2, '0')}</b><span>kun</span></div>
              <div className="pu-num"><b>{String(t.h).padStart(2, '0')}</b><span>soat</span></div>
              <div className="pu-num"><b>{String(t.m).padStart(2, '0')}</b><span>daqiqa</span></div>
              <div className="pu-num n-s"><b>{String(t.s).padStart(2, '0')}</b><span>soniya</span></div>
            </div>
          )}
          <Marquee text={`${date.weekday} ✦ ${date.full} ✦ soat ${date.time}`} className="pu-band c" />
        </section>
      )}

      {/* ============================ PLAYLIST PROGRAM ============================ */}
      <section className="pu-play">
        <div className="pu-player">
          <div className="pu-play-head">
            <span className="pu-k">Kechaning kayfiyati</span>
            <h2>Bazm <i>pleylisti</i></h2>
          </div>
          <div className="pu-album">
            <div className="pu-album-art"><Photo src={G(1)} w={500} alt="" /><span className="pu-album-sticker">Vol. 1</span></div>
            <div className="pu-album-meta">
              <b>{inv.eventLabel}</b>
              <span>{name} &amp; dugonalar · {date.year}</span>
              <span className="pu-now">Hozir: {prog[track]?.title}</span>
            </div>
          </div>
          <div className="pu-scrub" aria-hidden="true">
            <div className="pu-scrub-bar"><i /><b /></div>
            <div className="pu-scrub-t"><span>{date.time}</span><span>{endH}</span></div>
          </div>
          <div className="pu-ctrls">
            <span className="pu-ctrl" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 5v14M19 5 9 12l10 7z" /></svg></span>
            <button type="button" className="pu-ctrl big" onClick={music.toggle} aria-label={music.playing ? "Musiqani to'xtatish" : 'Musiqani yoqish'}>
              {music.playing
                ? <svg viewBox="0 0 24 24"><path d="M7 5h3v14H7zM14 5h3v14h-3z" /></svg>
                : <svg viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z" /></svg>}
            </button>
            <span className="pu-ctrl" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M18 5v14M5 5l10 7-10 7z" /></svg></span>
          </div>
          <ol className="pu-tracks">
            {prog.map((p, i) => (
              <li key={i} className={`pu-track ${i === track ? 'on' : ''} ${i < track ? 'past' : ''}`}>
                <span className="pu-track-n">{i === track ? <span className="pu-eq" aria-hidden="true"><i /><i /><i /></span> : String(i + 1).padStart(2, '0')}</span>
                <span className="pu-track-t"><b>{p.title}</b><small>{p.note}</small></span>
                <time>{p.dur}</time>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ============================ VENUE ============================ */}
      <section className="pu-venue">
        <h2 className="pu-big pu-lines"><span>QAYER</span><span className="pu-outline">DA?</span></h2>
        <div className="pu-venue-grid">
          <div className="pu-venue-text">
            <p className="pu-venue-name pu-rv">{inv.venue.name}</p>
            <p className="pu-venue-addr pu-rv">{inv.venue.address}</p>
            <p className="pu-venue-when pu-rv"><b>{date.weekday}, {date.full}</b> · soat {date.time}</p>
            <figure className="pu-print pu-venue-print">
              <div className="pu-torn-ph" style={{ clipPath: tornB }}><Photo src={G(2)} w={800} alt="" /></div>
              <span className="pu-tape t2" aria-hidden="true" />
            </figure>
          </div>
          <div className="pu-venue-map pu-rv">
            <MapCard inv={inv} />
            <CalendarButton inv={inv} className="pu-cal" />
          </div>
        </div>
      </section>

      {/* ============================ RSVP ============================ */}
      {f.rsvp !== false && (
        <section className="pu-rsvp">
          <h2 className="pu-rsvp-h"><span className="pu-big">MEN</span><span className="pu-big pu-outline">BORAMAN!</span></h2>
          <div className="pu-rsvp-card pu-rv">
            <span className="pu-tape t1" aria-hidden="true" />
            <p className="pu-rsvp-lead">Ismingizni yozing va tugmani <b>bosib turing</b> — joyingiz band qilinadi.</p>
            <Rsvp inv={inv} confettiColors={['#ff3d8b', '#ffd9e8', '#d7ff3a', '#ffffff', '#c0c0c8']} confettiShapes={['circle', 'square']} />
          </div>
        </section>
      )}

      {/* ============================ WISHES ============================ */}
      {f.wishes !== false && (
        <section className="pu-wishes">
          <h2 className="pu-big pu-lines"><span>TILAKLAR</span><span className="pu-outline">DEVORI</span></h2>
          <p className="pu-wishes-sub pu-rv">Kelinchakka bir og'iz shirin so'z yozib qoldiring — stiker bo'lib devorga yopishadi.</p>
          <WishStack inv={inv} initial={inv.demo ? SAMPLE_WISHES : []} className="pu-wish" />
        </section>
      )}

      {/* ============================ ENDING ============================ */}
      <section className="pu-end">
        <figure className="pu-item pu-polaroid e1"><div className="pu-pol-ph"><Photo src={G(4)} w={600} alt="" /></div><figcaption>shirin kecha</figcaption></figure>
        <figure className="pu-item pu-polaroid e2"><div className="pu-pol-ph"><Photo src={G(5)} w={600} alt="" /></div><figcaption>{date.dd}.{date.mm} ♡</figcaption></figure>
        <p className="pu-end-type">
          <span className="pu-end-line">SENSIZ</span>
          <span className="pu-end-line pu-outline">BAZM —</span>
          <span className="pu-end-line">BAZM</span>
          <span className="pu-end-line hot">EMAS!</span>
        </p>
        <p className="pu-end-sign"><i>Ko'rishguncha, dugonajon</i> — {inv.hosts.toLocaleLowerCase('uz')}</p>
        <ChromeHeart className="s5" label={`${date.dd}.${date.mm}`} />
      </section>
      <Marquee text={ticker} className="pu-band d" />
      <InviteCredit inv={inv} className="pu-credit" />
    </div>
  )
}
