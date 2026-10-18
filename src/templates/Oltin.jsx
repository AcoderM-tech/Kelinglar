import { useEffect, useRef, useState } from 'react'
import './oltin.css'
import { formatDate } from '../lib/date.js'
import { PHOTOS, SAMPLE_WISHES } from '../data/invitations.js'
import {
  CalendarButton, GoldText, Grain, InviteCredit, MapCard, Photo, Rsvp, Vinyl, WishStack,
  gfonts, gsap, img, reduceMotion, ScrollTrigger, SplitText, useFonts, useGateState, useIso, useMusic,
  useSmoothScroll, useTilt,
} from '../components/fx.jsx'

/*
 * Oltin yillar — "old-money heritage album".
 * Gate: velvet album cover with embossed gold "70" swings open in 3D, revealing the first page.
 * Signature: "Hayot hikmatlari" — pinned horizontal album: sepia prints with scalloped borders,
 * photo corners and fixed proverbs; then "Birinchi qadah" — a toast card where two glasses clink.
 */

const FONTS = gfonts('Libre+Caslon+Display', 'EB+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500')

/** Scalloped vintage print edge (1950s deckle) as a polygon mask. */
function scallopMask() {
  const W = 400, H = 500, A = 2.2, P = 9
  const p = []
  const e = (t) => 1 + A * Math.abs(Math.sin((t / P) * Math.PI))
  for (let x = 0; x <= W; x += 1.5) p.push([x, e(x)])
  for (let y = 0; y <= H; y += 1.5) p.push([W - e(y), y])
  for (let x = W; x >= 0; x -= 1.5) p.push([x, H - e(x)])
  for (let y = H; y >= 0; y -= 1.5) p.push([e(y), y])
  const d = 'M' + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L') + 'Z'
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${W} ${H}' preserveAspectRatio='none'><path d='${d}' fill='white'/></svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}
const SCALLOP = scallopMask()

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
  if (t.done) return <p className="ol-clock-done">Tantana bo'lib o'tdi. Tashrifingiz uchun rahmat!</p>
  const units = [[t.d, 'kun'], [t.h, 'soat'], [t.m, 'daqiqa'], [t.s, 'soniya']]
  return (
    <div className="ol-clock" role="timer" aria-label={`${t.d} kun ${t.h} soat ${t.m} daqiqa qoldi`}>
      {units.map(([v, l]) => (
        <div className="ol-clock-u" key={l}><GoldText as="b">{String(v).padStart(2, '0')}</GoldText><span>{l}</span></div>
      ))}
    </div>
  )
}

/* small engraved fleuron */
const Fleuron = ({ className = '' }) => (
  <svg className={`ol-fleuron ${className}`} viewBox="0 0 120 16" aria-hidden="true">
    <path d="M0 8h44M76 8h44" />
    <path d="M60 2l6 6-6 6-6-6z" />
    <path d="M48 8c3-4 6-4 8 0-2 4-5 4-8 0zM72 8c-3-4-6-4-8 0 2 4 5 4 8 0z" />
  </svg>
)

// Hayot hikmatlari — albom sahifalari (ma'lumot so'ramaydi, qotirilgan)
const WISDOM = [
  ['Ota rozi — Xudo rozi.', 'Xalq maqoli'],
  ["Yaxshi so'z — jon ozig'i.", 'Xalq maqoli'],
  ["Oila — baxtning beshigi.", 'Hayot saboqi'],
  ["Mehnat qilsang, rohat ko'rasan.", 'Xalq maqoli'],
  ["Ilm — aqlning chirog'i.", 'Ajdodlar hikmati'],
  ["Umr — eng qimmat xazina, uni yaqinlar bilan baham ko'r.", 'Yubilyarning o\'giti'],
]
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII']

/* Birinchi qadah: tugma bosilganda ikki qadah urishadi */
function Toast({ name }) {
  const [clinked, setClinked] = useState(false)
  const ref = useRef(null)
  const clink = () => {
    setClinked(true)
    const el = ref.current
    if (!el || reduceMotion()) return
    const q = gsap.utils.selector(el)
    gsap.timeline()
      .fromTo(q('.ol-gl.l'), { rotation: -18, x: -26 }, { rotation: 8, x: 6, duration: .5, ease: 'power3.in' }, 0)
      .fromTo(q('.ol-gl.r'), { rotation: 18, x: 26 }, { rotation: -8, x: -6, duration: .5, ease: 'power3.in' }, 0)
      .fromTo(q('.ol-spark'), { scale: 0, opacity: 1 }, { scale: 1.4, opacity: 0, duration: .9, ease: 'power2.out' }, .48)
      .to(q('.ol-gl.l'), { rotation: -6, x: 0, duration: .9, ease: 'elastic.out(1, .5)' }, .5)
      .to(q('.ol-gl.r'), { rotation: 6, x: 0, duration: .9, ease: 'elastic.out(1, .5)' }, .5)
  }
  const glass = cls => (
    <svg className={`ol-gl ${cls}`} viewBox="0 0 40 110" aria-hidden="true">
      <path d="M6 4 H34 C34 30 30 44 20 48 C10 44 6 30 6 4Z" className="ol-gl-cup" />
      <path d="M8 14 H32 C31 32 28 41 20 44 C12 41 9 32 8 14Z" className="ol-gl-wine" />
      <path d="M20 48 V96 M9 104 H31" className="ol-gl-stem" />
    </svg>
  )
  return (
    <div ref={ref} className="ol-toast-act">
      <div className="ol-glasses">
        {glass('l')}{glass('r')}
        <span className="ol-spark" aria-hidden="true" />
      </div>
      <button type="button" className="ol-toast-btn" onClick={clink}>{clinked ? 'Yana bir bor!' : 'Qadah ko‘tarish'}</button>
      <p className="ol-toast-amen" aria-live="polite">{clinked ? `${name} uchun — omin!` : '\u00a0'}</p>
    </div>
  )
}

const Corners = () => (<><i className="ol-cn tl" /><i className="ol-cn tr" /><i className="ol-cn bl" /><i className="ol-cn br" /></>)

export default function Oltin({ inv, preview = false, embed = false }) {
  useFonts(FONTS)
  const root = useRef(null)
  const gate = useRef(null)
  const busy = useRef(false)
  const menu = useTilt(5)
  const [open, setOpen] = useGateState(preview)
  const [gateOn, setGateOn] = useState(!preview)
  const music = useMusic(inv.music, embed)
  useSmoothScroll(open && !embed)

  const f = formatDate(inv.datetime)
  const name = inv.names[0]
  const nameKey = inv.names.join('|')
  const years = inv.extra?.years || 70
  const g = inv.gallery || []
  const album = g[0] || inv.cover
  const chest = g[1] || inv.cover
  const fireplace = g[2] || inv.cover
  const glasses = g[3] || inv.cover
  const velvet = g[5] || PHOTOS.blackPaper
  const fabric = g[6] || velvet
  const born = f.year - years
  const tlPhotos = [chest, album, glasses, fireplace, g[4] || album, inv.cover]
  const features = inv.features || {}

  const vars = {
    '--ol-velvet': `url(${img(velvet, 1600)})`,
    '--ol-fabric': `url(${img(fabric, 1600)})`,
    '--ol-paper': `url(${img(PHOTOS.parchment, 1400)})`,
    '--ol-marble': `url(${img(PHOTOS.marble, 1200)})`,
    '--ol-scallop': SCALLOP,
  }

  /* ---------------- gate: the album cover swings open ---------------- */
  const openGate = () => {
    if (busy.current) return
    busy.current = true
    music.play()
    const el = gate.current
    if (!el || reduceMotion()) { setOpen(true); setGateOn(false); return }
    const q = gsap.utils.selector(el)
    const tl = gsap.timeline()
    tl.to(q('.ol-g-btn'), { autoAlpha: 0, y: 10, duration: 0.4, ease: 'power2.in' }, 0)
      .to(q('.ol-g-cover'), { rotationY: -168, duration: 1.7, ease: 'power3.inOut' }, 0.15)
      .to(q('.ol-g-coverdim'), { opacity: 0.6, duration: 0.85, ease: 'power1.in' }, 0.15)
      .fromTo(q('.ol-g-spine'), { opacity: 0.9 }, { opacity: 0.25, duration: 1.4 }, 0.4)
      .from(q('.ol-g-page-in > *'), { y: 18, autoAlpha: 0, duration: 0.9, stagger: 0.09, ease: 'power3.out' }, 0.95)
      .set(q('.ol-g-cover'), { autoAlpha: 0 }, 1.86)
      .to(q('.ol-g-page'), { scale: 1.12, duration: 1.1, ease: 'power2.in' }, 2.35)
      .call(() => setOpen(true), null, 2.75)
      .to(el, { autoAlpha: 0, duration: 0.7, ease: 'power1.inOut', onComplete: () => setGateOn(false) }, 2.75)
  }

  /* ---------------- hero intro ---------------- */
  useIso(() => {
    const el = root.current
    if (!open || !el || reduceMotion()) return
    const ctx = gsap.context(() => {
      const split = SplitText.create('.ol-name', { type: 'chars', charsClass: 'ol-ch' })
      const tl = gsap.timeline({ delay: 0.1 })
      tl.from('.ol-hero-photo', { scale: 1.18, duration: 2.6, ease: 'power3.out' }, 0)
        .from('.ol-70', { scale: 0.86, autoAlpha: 0, duration: 1.8, ease: 'power3.out' }, 0.1)
        .from('.ol-hero .ol-rule i', { scaleX: 0, duration: 1.4, ease: 'power3.inOut' }, 0.3)
        .from(split.chars, { yPercent: 70, autoAlpha: 0, duration: 1, stagger: 0.035, ease: 'power3.out' }, 0.6)
        .from('.ol-hero .ol-fade', { y: 16, autoAlpha: 0, duration: 1.1, stagger: 0.1, ease: 'power3.out' }, 0.8)
      return () => split.revert()
    }, el)
    return () => ctx.revert()
  }, [open, nameKey])

  /* ---------------- scroll choreography ---------------- */
  useIso(() => {
    const el = root.current
    if (!el) return
    if (reduceMotion()) return
    const ctx = gsap.context(() => {
      // hero parallax
      gsap.to('.ol-hero-photo', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.ol-hero', start: 'top top', end: 'bottom top', scrub: true } })
      gsap.to('.ol-hero-in', { yPercent: -18, autoAlpha: 0.2, ease: 'none', scrollTrigger: { trigger: '.ol-hero', start: 'top top', end: 'bottom top', scrub: true } })

      // message
      gsap.from('.ol-drop', { autoAlpha: 0, scale: 1.3, transformOrigin: '30% 70%', duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: '.ol-msg-text', start: 'top 80%', once: true } })
      gsap.from('.ol-msg-print', { rotation: -9, y: 80, autoAlpha: 0, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: '.ol-msg-print', start: 'top 92%', once: true } })

      // UMR YO'LI — pinned horizontal album
      const track = el.querySelector('.ol-tl-track')
      const dist = () => track.scrollWidth - innerWidth
      const h = gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: '.ol-tl', start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.7, anticipatePin: 1, invalidateOnRefresh: true },
      })
      gsap.fromTo('.ol-thread path', { drawSVG: '0%' }, {
        drawSVG: '100%', ease: 'none',
        scrollTrigger: { trigger: '.ol-tl', start: 'top top', end: () => `+=${dist()}`, scrub: 0.7, invalidateOnRefresh: true },
      })
      gsap.fromTo('.ol-tl-bar i', { scaleX: 0 }, {
        scaleX: 1, ease: 'none',
        scrollTrigger: { trigger: '.ol-tl', start: 'top top', end: () => `+=${dist()}`, scrub: true, invalidateOnRefresh: true },
      })
      gsap.utils.toArray('.ol-yr').forEach((p) => {
        const print = p.querySelector('.ol-print-wrap')
        gsap.fromTo(print, { rotation: Number(p.dataset.r || 0) * 2.5, y: 40 }, {
          rotation: () => Number(p.dataset.r || 0), y: 0, ease: 'none',
          scrollTrigger: { trigger: p, containerAnimation: h, start: 'left right', end: 'center center', scrub: true },
        })
        gsap.from(p.querySelectorAll('.ol-yr-cap'), {
          y: 24, autoAlpha: 0, duration: 1, ease: 'power3.out',
          scrollTrigger: { trigger: p, containerAnimation: h, start: 'left 65%', toggleActions: 'play none none reverse' },
        })
      })

      // menu card
      gsap.fromTo('.ol-menu-bg img', { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.ol-menu', start: 'top bottom', end: 'bottom top', scrub: true } })
      gsap.from('.ol-menu-card', { y: 120, rotationX: 18, autoAlpha: 0, transformPerspective: 1200, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: '.ol-menu', start: 'top 60%', once: true } })
      gsap.from('.ol-menu-card .ol-toast-t, .ol-menu-card .ol-toast-act', { y: 20, autoAlpha: 0, duration: 0.9, stagger: 0.14, ease: 'power3.out', scrollTrigger: { trigger: '.ol-menu-card', start: 'top 55%', once: true } })

      // reveals
      gsap.utils.toArray('.ol-rv').forEach((n) => {
        gsap.from(n, { y: 40, autoAlpha: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: n, start: 'top 88%', once: true } })
      })
      gsap.utils.toArray('.ol-sec .ol-rule i').forEach((r) => {
        gsap.from(r, { scaleX: 0, duration: 1.4, ease: 'power3.inOut', scrollTrigger: { trigger: r, start: 'top 92%', once: true } })
      })

      // ending
      gsap.fromTo('.ol-end-bg img', { scale: 1.2, yPercent: -6 }, { scale: 1, yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.ol-end', start: 'top bottom', end: 'bottom bottom', scrub: true } })
      gsap.from('.ol-end-in > *', { y: 46, autoAlpha: 0, stagger: 0.14, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: '.ol-end', start: 'top 45%', once: true } })
    }, el)
    return () => ctx.revert()
  }, [])

  useEffect(() => { if (open) requestAnimationFrame(() => ScrollTrigger.refresh()) }, [open])

  const msg = inv.message || ''
  const first = msg.charAt(0)
  const rest = msg.slice(1)

  // gold thread path across the track (one gentle wave per panel)
  const N = WISDOM.length + 1
  let d = 'M0 62'
  for (let i = 0; i < N; i++) {
    const x0 = i * 100, up = i % 2 ? 54 : 70
    d += ` C${x0 + 30} ${up}, ${x0 + 70} ${up}, ${x0 + 100} 62`
  }

  return (
    <div ref={root} className={`invite t-oltin ${open ? 'is-open' : ''}`} style={vars}>
      {/* ============ GATE — the album ============ */}
      {gateOn && (
        <div ref={gate} className="ol-g" role="dialog" aria-label="Yubiley albomi">
          <div className="ol-g-page ol-paper">
            <span className="ol-g-spine" aria-hidden="true" />
            <div className="ol-g-page-in">
              <span className="ol-sc">Bag'ishlov</span>
              <p className="ol-g-page-name">{name}</p>
              <p className="ol-g-page-sub">umr yo'lining {years} yili — bir albomda</p>
              <Fleuron />
              <p className="ol-g-page-yrs">{born} — {born + years}</p>
              <p className="ol-g-page-host">{inv.hosts}</p>
            </div>
          </div>
          <div className="ol-g-cover">
            <div className="ol-g-face front">
              <div className="ol-g-velvet" aria-hidden="true" />
              <div className="ol-g-frame">
                <span className="ol-sc ol-g-kick">{inv.eventLabel}</span>
                <GoldText as="p" className="ol-g-70" aria-label={`${years} yil`}>{years}</GoldText>
                <span className="ol-g-name">{name}</span>
                <span className="ol-g-yrs">{born} · {born + years}</span>
                <button type="button" className="ol-g-btn" data-open onClick={openGate}>Albomni ochish</button>
              </div>
              <span className="ol-g-coverdim" aria-hidden="true" />
            </div>
            <div className="ol-g-face back" aria-hidden="true" />
          </div>
        </div>
      )}

      {/* ============ HERO ============ */}
      <section className="ol-hero" aria-label="Yubiley">
        <div className="ol-hero-bg" aria-hidden="true"><Photo src={inv.cover} w={2000} eager className="ol-hero-photo" /></div>
        <div className="ol-hero-in">
          <p className="ol-sc ol-fade ol-hero-yrs">{born} — {born + years}</p>
          <GoldText as="p" className="ol-70" aria-label={`${years} yil`}>{years}</GoldText>
          <p className="ol-hero-ev ol-fade">{inv.eventLabel.toLowerCase()}</p>
          <span className="ol-rule" aria-hidden="true"><i /></span>
          <h1 className="ol-name" key={nameKey}>{name}</h1>
          <p className="ol-hero-date ol-fade">{f.weekday}, {f.day}-{f.month} {f.year} · soat {f.time}</p>
        </div>
        <span className="ol-hero-side l" aria-hidden="true">{inv.eventLabel} · {years} yil</span>
        <span className="ol-hero-side r" aria-hidden="true">{inv.venue.name}</span>
        <span className="ol-hero-cue ol-fade" aria-hidden="true">Varaqlang</span>
      </section>

      {/* ============ MESSAGE ============ */}
      <section className="ol-sec ol-msg ol-paper">
        <div className="ol-msg-text">
          <span className="ol-sc ol-burg">{inv.greeting || 'Hurmatli mehmon'}</span>
          <Fleuron className="left" />
          <p className="ol-msg-p">
            <span className="ol-drop" aria-hidden="true">{first}</span>
            <span className="sr-only">{first}</span>{rest}
          </p>
          <div className="ol-msg-sign">
            <span className="ol-sc">Hurmat bilan,</span>
            <b>{inv.hosts}</b>
          </div>
        </div>
        <figure className="ol-msg-print">
          <div className="ol-print-wrap">
            <div className="ol-print"><Photo src={album} w={1000} alt="Eski oilaviy albom" /></div>
            <Corners />
          </div>
          <figcaption>Oilaviy albomdan</figcaption>
        </figure>
      </section>

      {/* ============ HAYOT HIKMATLARI — horizontal album ============ */}
      <section className="ol-tl" aria-label="Hayot hikmatlari">
        <div className="ol-tl-head" aria-hidden="true">
          <span className="ol-sc">Hayot hikmatlari</span>
          <span className="ol-tl-bar"><i /></span>
        </div>
        <div className="ol-tl-track">
          <svg className="ol-thread" viewBox={`0 0 ${N * 100} 100`} preserveAspectRatio="none" aria-hidden="true"><path d={d} /></svg>
          <div className="ol-tl-intro">
            <span className="ol-sc">{born} — {f.year}</span>
            <h2 className="ol-h2">Hayot <em>hikmatlari</em></h2>
            <p>{years} yil — bir albomda. Har sahifada yubilyarimiz yashab o'tgan bir hikmat.</p>
            <span className="ol-tl-swipe">Varaqlang <i /></span>
          </div>
          {WISDOM.map(([t, src], i) => (
            <article className={`ol-yr ${i === WISDOM.length - 1 ? 'now' : ''}`} key={i} data-r={[-3, 2.5, -1.5, 3, -2.5, 1.5][i % 6]}>
              <div className="ol-print-wrap">
                <div className="ol-print"><Photo src={tlPhotos[i % tlPhotos.length]} w={800} alt="" /></div>
                <Corners />
              </div>
              <div className="ol-yr-meta">
                <span className="ol-yr-num">{ROMAN[i]}</span>
                <p className="ol-yr-cap">{t}</p>
                <small className="ol-yr-src">— {src}</small>
              </div>
            </article>
          ))}
          <div className="ol-tl-end" aria-hidden="true" />
        </div>
      </section>

      {/* ============ BIRINCHI QADAH — tabrik lahzasi ============ */}
      <section className="ol-menu">
        <div className="ol-menu-bg" aria-hidden="true"><Photo src={fireplace} w={1800} /></div>
        <div ref={menu} className="ol-menu-card ol-paper">
          <span className="ol-sc ol-burg">{f.day}-{f.month}, {f.weekday.toLowerCase()}</span>
          <h2 className="ol-menu-h">Birinchi qadah</h2>
          <Fleuron />
          <p className="ol-toast-t">Aziz {name} uchun! Umri uzoq, dasturxoni to'kin, farzandu nevaralari davrasida doimo baxtiyor bo'lsin. {years} yil — bu faqat boshlanishi.</p>
          <Toast name={name} />
          <Fleuron />
          <p className="ol-menu-venue">{inv.venue.name}</p>
        </div>
      </section>

      {/* ============ COUNTDOWN ============ */}
      {features.countdown !== false && (
        <section className="ol-sec ol-count">
          <span className="ol-sc ol-rv">Bayramgacha</span>
          <h2 className="ol-h2 ol-rv">Qolgan <em>kunlar</em></h2>
          <span className="ol-rule"><i /></span>
          <div className="ol-rv"><Countdown datetime={inv.datetime} /></div>
          <p className="ol-count-d ol-rv">{f.weekday}, {f.day}-{f.month} {f.year} · soat {f.time}</p>
          <div className="ol-rv"><CalendarButton inv={inv} className="ol-cal" /></div>
        </section>
      )}

      {/* ============ VENUE ============ */}
      <section className="ol-sec ol-venue">
        <div className="ol-venue-head ol-rv">
          <span className="ol-sc">Manzil</span>
          <h2 className="ol-h2">{inv.venue.name}</h2>
          <p>{inv.venue.address}</p>
        </div>
        <div className="ol-venue-map ol-rv"><MapCard inv={inv} className="ol-map" /></div>
      </section>

      {/* ============ RSVP ============ */}
      {features.rsvp !== false && (
        <section className="ol-sec ol-rsvp">
          <div className="ol-rsvp-card ol-paper ol-rv">
            <span className="ol-sc ol-burg">Javobingiz</span>
            <h2 className="ol-h2 dark">Tashrifingizni <em>tasdiqlang</em></h2>
            <Fleuron />
            <Rsvp inv={inv} confettiColors={['#c6a15b', '#efe6d2', '#0f2a22', '#6b1f2a']} className="ol-rsvp-form" />
          </div>
        </section>
      )}

      {/* ============ WISHES ============ */}
      {features.wishes !== false && (
        <section className="ol-sec ol-book">
          <div className="ol-book-head ol-rv">
            <span className="ol-sc">Mehmonlar so'zi</span>
            <h2 className="ol-h2">Tabriklar <em>kitobi</em></h2>
            <p>Yubilyarga ezgu tilaklaringizni yozib qoldiring</p>
          </div>
          <div className="ol-book-page ol-paper ol-rv">
            <WishStack inv={inv} initial={inv.demo ? SAMPLE_WISHES : []} className="ol-wishes" />
          </div>
        </section>
      )}

      {/* ============ ENDING ============ */}
      <section className="ol-end">
        <div className="ol-end-bg" aria-hidden="true"><Photo src={glasses} w={2000} /></div>
        <div className="ol-end-in">
          <span className="ol-sc">{name}</span>
          <p className="ol-end-t">Ulug' yoshingiz</p>
          <GoldText as="p" className="ol-end-g">muborak bo'lsin</GoldText>
          <Fleuron />
          <p className="ol-end-s">Sizni {f.day}-{f.month} kuni kutib qolamiz</p>
        </div>
      </section>

      <InviteCredit inv={inv} className="ol-credit" />
      <Vinyl music={music} label={String(years)} />
      <Grain opacity={0.07} />
    </div>
  )
}
