import { useEffect, useMemo, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import './uzuk.css'
import { formatDate, toInstant } from '../lib/date.js'
import { PHOTOS, SAMPLE_WISHES } from '../data/invitations.js'
import {
  CalendarButton, Grain, InviteCredit, MapCard, Photo, Rsvp, ScratchCard, WishStack,
  gfonts, gsap, ScrollTrigger, SplitText, reduceMotion, useFonts, useGateState, useIso, useMusic, useSmoothScroll,
} from '../components/fx.jsx'

/* UZUK — Fotiha. "Moda jurnalining maxsus soni": muqova varaqlanadi, ichida editorial sahifalar. */

const FONTS = gfonts('Playfair+Display:ital,wght@0,400;0,700;0,900;1,400;1,700;1,900', 'Instrument+Serif:ital@0;1', 'Manrope:wght@400;500;600;700')
const DUO = "Ilohim, bu ikki yoshning yo'lini ochiq, rizqini butun, baxtini abadiy qil. Ikki oilaning bugungi duosi ularning eng ishonchli tayanchi bo'lsin."

/* deterministic barcode from a digit string */
function Barcode({ code, className = '' }) {
  const bars = useMemo(() => {
    let a = [...code].reduce((s, c) => s * 31 + c.charCodeAt(0), 7) % 2147483647 || 11
    const r = () => { a = (a * 16807) % 2147483647; return a / 2147483647 }
    const out = []; let x = 0
    out.push([x, 1.4]); x += 2.6; out.push([x, 1.4]); x += 3
    for (let i = 0; i < 38; i++) { const w = r() < .55 ? 1 : r() < .7 ? 2 : 3; if (r() > .42) out.push([x, w]); x += w + (r() < .6 ? 1.2 : 2.2) }
    out.push([x, 1.4]); x += 2.6; out.push([x, 1.4]); x += 1.4
    return { out, w: x }
  }, [code])
  return (
    <svg className={`uz-barcode ${className}`} viewBox={`0 0 ${bars.w} 30`} preserveAspectRatio="none" aria-hidden="true">
      {bars.out.map(([x, w], i) => <rect key={i} x={x} y="0" width={w} height={i < 2 || i > bars.out.length - 3 ? 30 : 26} />)}
    </svg>
  )
}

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

function Countdown({ datetime }) {
  const t = useCountdown(datetime)
  if (t.done) return <p className="uz-cd-done">Kecha bo'lib o'tdi. Tashrifingiz uchun rahmat!</p>
  const units = [[t.d, 'kun'], [t.h, 'soat'], [t.m, 'daqiqa'], [t.s, 'soniya']]
  return (
    <div className="uz-cd" role="timer" aria-label={`${t.d} kun ${t.h} soat ${t.m} daqiqa qoldi`}>
      {units.map(([v, l]) => (
        <div key={l} className="uz-cd-u"><b>{String(v).padStart(2, '0')}</b><span>{l}</span></div>
      ))}
    </div>
  )
}

/* refined celebration when the date is revealed */
function celebrate(el) {
  if (reduceMotion() || !el) return
  const r = el.getBoundingClientRect()
  const colors = ['#c9a24b', '#f3dc9a', '#e9c9cf', '#b0546a', '#ffffff']
  const y = (r.top + r.height * .5) / innerHeight
  const base = { particleCount: 36, startVelocity: 34, spread: 52, ticks: 260, gravity: .7, scalar: .72, colors, shapes: ['circle', 'square'], drift: 0 }
  confetti({ ...base, angle: 60, origin: { x: Math.max(0, r.left / innerWidth), y } })
  confetti({ ...base, angle: 120, origin: { x: Math.min(1, r.right / innerWidth), y } })
  setTimeout(() => confetti({ ...base, particleCount: 24, spread: 100, startVelocity: 20, angle: 90, origin: { x: (r.left + r.width / 2) / innerWidth, y: r.top / innerHeight } }), 240)
}

export default function Uzuk({ inv, preview = false, embed = false }) {
  const root = useRef(null)
  const [open, setOpen] = useGateState(preview)
  const [intro, setIntro] = useState(!!preview)
  const music = useMusic(inv.music, embed)
  useSmoothScroll(open && !embed)
  useFonts(FONTS)

  const date = formatDate(inv.datetime)
  const [n1, n2] = inv.names
  const names = inv.names.join('|')
  const g = inv.gallery?.length ? inv.gallery : [inv.cover]
  const G = (i) => g[i % g.length]
  const f = inv.features || {}
  const issue = Number(date.mm)
  const scratchKey = `kelinglar:${inv.slug}:sana`
  const [revealed, setRevealed] = useState(() => {
    if (preview || embed) return true
    try { return !!localStorage.getItem(scratchKey) } catch { return false }
  })
  const [folio, setFolio] = useState('01')

  const contents = [
    { id: 'uz-maktub', no: '04', t: 'Tahririyatdan', d: 'Ikki oiladan sizga maktub' },
    { id: 'uz-lavha', no: '08', t: 'Fotolavha', d: 'Kechaning ranglari' },
    { id: 'uz-sana', no: '12', t: 'Sana — sir', d: 'Oltin qatlamni tirnab oching' },
    { id: 'uz-duo', no: '16', t: 'Oq fotiha duosi', d: 'Oqsoqollar so‘zi' },
    { id: 'uz-manzil', no: '18', t: 'Manzil', d: inv.venue.name },
    f.rsvp !== false ? { id: 'uz-kupon', no: '20', t: 'Javob kuponi', d: 'Ishtirokingizni tasdiqlang' } : null,
    f.wishes !== false ? { id: 'uz-maktublar', no: '22', t: 'Tahririyatga maktublar', d: 'Tilaklaringizni yozing' } : null,
  ].filter(Boolean)

  const jump = (id) => {
    const el = document.getElementById(id)
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 10, behavior: reduceMotion() ? 'auto' : 'smooth' })
  }

  /* ---------------- gate: the cover turns from the spine ---------------- */
  const openIssue = () => {
    music.play()
    if (reduceMotion()) { setIntro(true); setOpen(true); return }
    const q = gsap.utils.selector(root.current)
    gsap.killTweensOf(q('.uz-cv-cta, .uz-cv-line, .uz-mast span'))
    gsap.set(q('.uz-cv-line, .uz-mast span'), { clearProps: 'opacity,transform' })
    const tl = gsap.timeline({ onComplete: () => setOpen(true) })
    tl.to(q('.uz-cv-cta, .uz-gate-hint'), { opacity: 0, y: 10, duration: .35, ease: 'power2.in' }, 0)
      .to(q('.uz-cover'), { z: 30, duration: .3, ease: 'power2.out' }, 0)
      .to(q('.uz-cover'), { rotationY: -180, z: 0, duration: 1.75, ease: 'power3.inOut' }, .18)
      .to(q('.uz-cv-shade'), { opacity: .55, duration: .85, ease: 'power1.in' }, .18)
      .to(q('.uz-cv-back-shade'), { opacity: 0, duration: .8, ease: 'power1.out' }, 1.05)
      .to(q('.uz-gate-desk, .uz-mag-edge'), { opacity: 0, duration: 1.1, ease: 'power1.inOut' }, .5)
      .call(() => setIntro(true), null, .75)
      .set(q('.uz-cv-front'), { visibility: 'hidden' }, 1.06)
      .set(q('.uz-cv-back'), { visibility: 'visible' }, 1.06)
      .to(q('.uz-cv-back'), { opacity: 0, duration: .45, ease: 'power1.in' }, 1.65)
  }

  /* cover intro (masthead letters rise) */
  useIso(() => {
    if (open || reduceMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('.uz-mast span', { yPercent: 70, opacity: 0, duration: 1.3, stagger: .06, ease: 'expo.out', delay: .2 })
      gsap.from('.uz-cv-line', { y: 18, opacity: 0, duration: 1, stagger: .08, ease: 'power3.out', delay: .6 })
      gsap.from('.uz-cv-cta', { y: 20, opacity: 0, duration: .9, ease: 'power3.out', delay: 1.1 })
    }, root)
    return () => ctx.revert()
  }, [])

  /* hero intro, after the cover starts turning */
  useIso(() => {
    if (!intro) return
    const el = root.current
    if (reduceMotion()) return
    let split
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: .1 })
      tl.from('.uz-hero-photo', { clipPath: 'inset(0 0 100% 0)', duration: 1.6, ease: 'expo.inOut' }, 0)
        .from('.uz-hero-photo img', { scale: 1.35, duration: 2.2, ease: 'expo.out' }, .2)
        .from('.uz-hero .uz-h-in', { y: 26, opacity: 0, duration: 1, stagger: .08, ease: 'power3.out' }, .5)
      const nm = el.querySelector('.uz-hero-names')
      if (nm) {
        split = new SplitText(nm.querySelectorAll('.uz-nm'), { type: 'chars', mask: 'chars' })
        tl.from(split.chars, { yPercent: 110, duration: 1.2, stagger: .035, ease: 'expo.out' }, .35)
      }
    }, el)
    return () => { ctx.revert(); split?.revert() }
  }, [intro, names])

  /* scroll choreography */
  useIso(() => {
    const el = root.current
    if (!el) return
    const rm = reduceMotion()
    const ctx = gsap.context(() => {
      const folios = () => gsap.utils.toArray('[data-folio]').forEach(s => {
        ScrollTrigger.create({ trigger: s, start: 'top 55%', end: 'bottom 55%', onToggle: (st) => st.isActive && setFolio(s.dataset.folio) })
      })
      if (rm) { folios(); return }
      // clip-path photo reveals
      gsap.utils.toArray('.uz-clip').forEach(n => {
        gsap.fromTo(n, { clipPath: 'inset(18% 12% 18% 12%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: n, start: 'top 95%', end: 'top 35%', scrub: .6 } })
        const im = n.querySelector('img')
        if (im) gsap.fromTo(im, { scale: 1.3 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: n, start: 'top 95%', end: 'bottom 20%', scrub: .6 } })
      })
      gsap.utils.toArray('.uz-rv').forEach(n => {
        gsap.from(n, { y: 40, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: n, start: 'top 88%', once: true } })
      })
      // hairline rules draw
      gsap.utils.toArray('.uz-rule').forEach(n => {
        gsap.from(n, { scaleX: 0, transformOrigin: 'left center', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: n, start: 'top 92%', once: true } })
      })
      // contents rows
      gsap.from('.uz-toc-row', { y: 30, opacity: 0, duration: .9, stagger: .07, ease: 'power3.out', scrollTrigger: { trigger: '.uz-toc-list', start: 'top 80%', once: true } })
      // drop cap
      gsap.from('.uz-dropcap', { yPercent: 30, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.uz-letter', start: 'top 75%', once: true } })
      // pull quote words
      const pq = el.querySelector('.uz-pull q')
      if (pq) {
        const sp = new SplitText(pq, { type: 'words' })
        gsap.from(sp.words, { opacity: .12, ease: 'none', stagger: .1, scrollTrigger: { trigger: pq, start: 'top 85%', end: 'bottom 50%', scrub: true } })
      }
      // horizontal strip
      const strip = el.querySelector('.uz-strip-track')
      if (strip) {
        const dist = () => Math.max(0, strip.scrollWidth - innerWidth)
        const tween = gsap.to(strip, {
          x: () => -dist(), ease: 'none',
          scrollTrigger: { trigger: '.uz-strip', start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: .8, invalidateOnRefresh: true, anticipatePin: 1 },
        })
        gsap.utils.toArray('.uz-strip-item img').forEach(im => {
          gsap.fromTo(im, { xPercent: -8 }, { xPercent: 8, ease: 'none', scrollTrigger: { trigger: im.parentElement, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } })
        })
        gsap.to('.uz-strip-bar i', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.uz-strip', start: 'top top', end: () => `+=${dist()}`, scrub: true } })
      }
      // duo — words light up as you read
      gsap.fromTo('.uz-qw', { opacity: .14 }, { opacity: 1, ease: 'none', stagger: .12, scrollTrigger: { trigger: '.uz-quote', start: 'top 82%', end: 'bottom 48%', scrub: true } })
      gsap.from('.uz-quote-mark', { scale: .4, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.uz-quote', start: 'top 85%', once: true } })
      // ending
      gsap.fromTo('.uz-end-photo img', { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.uz-end', start: 'top bottom', end: 'bottom bottom', scrub: true } })
      gsap.from('.uz-end-word', { yPercent: 40, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.uz-end', start: 'top 45%', once: true } })
      folios()
      // parallax
      gsap.utils.toArray('[data-speed]').forEach(n => {
        const s = parseFloat(n.dataset.speed)
        gsap.fromTo(n, { yPercent: -s * 50 }, { yPercent: s * 50, ease: 'none', scrollTrigger: { trigger: n.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } })
      })
    }, el)
    return () => ctx.revert()
  }, [])

  const onReveal = () => {
    setRevealed(true)
    const card = root.current?.querySelector('.uz-scratch')
    celebrate(card)
    if (reduceMotion()) return
    const q = gsap.utils.selector(root.current)
    gsap.timeline()
      .from(q('.uz-date-day'), { scale: 1.25, opacity: 0, duration: 1.4, ease: 'expo.out' }, .15)
      .from(q('.uz-date-meta > *'), { y: 16, opacity: 0, duration: .8, stagger: .08, ease: 'power3.out' }, .35)
      .fromTo(q('.uz-date-sheen'), { xPercent: -120 }, { xPercent: 120, duration: 1.6, ease: 'power2.inOut' }, .3)
  }
  useIso(() => {
    if (!revealed || reduceMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('.uz-after > *', { y: 24, opacity: 0, duration: .9, stagger: .1, ease: 'power3.out', delay: .5 })
    }, root)
    return () => ctx.revert()
  }, [revealed])

  const code = `${date.dd}${date.mm}${date.year}${issue}`

  return (
    <div ref={root} className={`invite t-uzuk ${open ? 'is-open' : ''} ${intro ? 'uz-intro' : ''}`}>
      <Grain opacity={0.07} blend="multiply" />

      {/* ============================ GATE: MAGAZINE COVER ============================ */}
      {!open && (
        <div className="uz-gate">
          <div className="uz-gate-desk" aria-hidden="true">
            <Photo src={PHOTOS.pinkSilk} w={1800} eager alt="" />
          </div>
          <div className="uz-mag">
            <span className="uz-mag-edge" aria-hidden="true" />
            <div className="uz-cover">
              <div className="uz-cv-front">
                <Photo src={inv.cover} w={1600} eager alt="Uzuk taqilgan qo'l" className="uz-cv-photo" />
                <div className="uz-cv-scrim" aria-hidden="true" />
                <p className="uz-cv-top uz-cv-line"><span>Kelinglar nashri</span><span>№ {issue} · {date.month} {date.year}</span></p>
                <h1 className="uz-mast" aria-label="Fotiha">{'FOTIHA'.split('').map((c, i) => <span key={i}>{c}</span>)}</h1>
                <p className="uz-cv-sub uz-cv-line"><i>Maxsus son</i> — {inv.eventLabel}</p>

                <div className="uz-cv-story">
                  <span className="uz-cv-kick uz-cv-line">Muqova hikoyasi</span>
                  <p className="uz-cv-names uz-cv-line">{n1}{n2 && <> <em>&amp;</em><br />{n2}</>}</p>
                  <p className="uz-cv-tag uz-cv-line">Ikki oila — bir dasturxon</p>
                </div>

                <ul className="uz-cv-lines">
                  <li className="uz-cv-line"><b>{date.month[0].toUpperCase() + date.month.slice(1)} maxsus soni</b>Fotiha kechasining barcha sirlari</li>
                  <li className="uz-cv-line"><b>Sana — sir</b>12-sahifada oltin qatlamni tirnab oching</li>
                  {f.rsvp !== false
                    ? <li className="uz-cv-line"><b>+ Javob kuponi</b>siz uchun maxsus</li>
                    : <li className="uz-cv-line"><b>+ Oq fotiha duosi</b>16-sahifada</li>}
                </ul>

                <div className="uz-cv-foot">
                  <div className="uz-cv-code uz-cv-line">
                    <Barcode code={code} />
                    <span>{date.dd} {date.mm} {date.year} · № {issue}</span>
                  </div>
                  <button type="button" className="uz-cv-cta" data-open onClick={openIssue}>
                    <span>Jurnalni ochish</span>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" /></svg>
                  </button>
                </div>
                <span className="uz-cv-curl" aria-hidden="true" />
                <span className="uz-cv-shade" aria-hidden="true" />
              </div>
              <div className="uz-cv-back" aria-hidden="true">
                <Photo src={PHOTOS.pinkSilk} w={1200} eager alt="" />
                <p><i>Sevgi</i> — eng nafis bezak.</p>
                <span className="uz-cv-back-shade" />
              </div>
            </div>
          </div>
          <p className="uz-gate-hint" aria-hidden="true">Muqovani varaqlang</p>
        </div>
      )}

      {/* ============================ RUNNING FOLIO ============================ */}
      <div className="uz-folio" aria-hidden="true"><span>Fotiha</span><b>{folio}</b></div>
      {music.has && (
        <button type="button" className={`uz-sound ${music.playing ? 'on' : ''}`} onClick={music.toggle} aria-label={music.playing ? "Musiqani to'xtatish" : 'Musiqani yoqish'}>
          <span className="uz-eq" aria-hidden="true"><i /><i /><i /><i /></span>
          <span>{music.playing ? 'Musiqa' : 'Ovoz'}</span>
        </button>
      )}

      {/* ============================ 02 · COVER STORY ============================ */}
      <header className="uz-hero" data-folio="02">
        <div className="uz-runhead uz-h-in"><span>Fotiha</span><span>{date.month} {date.year}</span><span>02</span></div>
        <div className="uz-hero-grid">
          <div className="uz-hero-text">
            <span className="uz-kick uz-h-in">Muqova hikoyasi · {inv.eventLabel}</span>
            <h2 className="uz-hero-names" key={names}>
              <span className="uz-nm">{n1}</span>
              {n2 && <span className="uz-amp uz-h-in">&amp;</span>}
              {n2 && <span className="uz-nm">{n2}</span>}
            </h2>
            <p className="uz-deck uz-h-in">Ikki oila bir dasturxon atrofida jam bo'ladi. {date.season} oqshomida — oq fotiha, uzuk va eng yaqin insonlar.</p>
            <p className="uz-byline uz-h-in">Mezbonlar: <b>{inv.hosts}</b></p>
          </div>
          <figure className="uz-hero-fig">
            <div className="uz-hero-photo"><Photo src={inv.cover || G(0)} w={1400} eager alt="Ko'k baxmaldagi olmos uzuk" /></div>
            <figcaption className="uz-h-in"><b>1</b> Olmos — abadiyat ramzi. Uzuk ko'k baxmal ustida.</figcaption>
          </figure>
        </div>
      </header>

      {/* ============================ 03 · CONTENTS ============================ */}
      <section className="uz-toc" data-folio="03">
        <div className="uz-toc-head">
          <span className="uz-kick">Mundarija</span>
          <h2 className="uz-h2">Ushbu <i>sonda</i></h2>
          <figure className="uz-toc-fig uz-clip"><Photo src={G(1)} w={900} alt="Pushti toshli uzuk" /></figure>
          <p className="uz-cap"><b>2</b> Atirgul oltinidan uzuk, pushti tosh bilan.</p>
        </div>
        <ol className="uz-toc-list">
          {contents.map(c => (
            <li key={c.id} className="uz-toc-row">
              <button type="button" onClick={() => jump(c.id)}>
                <span className="uz-toc-no">{c.no}</span>
                <span className="uz-toc-t"><b>{c.t}</b><small>{c.d}</small></span>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </button>
            </li>
          ))}
        </ol>
      </section>

      {/* ============================ 04 · LETTER ============================ */}
      <section id="uz-maktub" className="uz-letter" data-folio="04">
        <div className="uz-sec-head"><span className="uz-sec-no">04</span><span className="uz-kick">Tahririyatdan</span></div>
        <hr className="uz-rule" />
        <div className="uz-letter-grid">
          <div className="uz-letter-body">
            <p className="uz-greet uz-rv">{inv.greeting},</p>
            <p className="uz-text">
              <span className="uz-dropcap" aria-hidden="true">{inv.message?.[0] || 'I'}</span>
              <span className="uz-sr">{inv.message?.[0] || ''}</span>{inv.message ? inv.message.slice(1) : ''}
            </p>
            <p className="uz-text uz-rv">Bu kecha ikki xonadon uchun yangi sahifa ochiladi. Biz uni eng aziz insonlarimiz — siz bilan birga varaqlamoqchimiz.</p>
            <p className="uz-sign uz-rv"><span>Hurmat bilan,</span><b>{inv.hosts}</b></p>
          </div>
          <figure className="uz-letter-fig">
            <div className="uz-clip uz-letter-photo"><Photo src={G(2)} w={1000} alt="Krem rang atlas burmalari" /></div>
            <figcaption className="uz-cap"><b>3</b> Krem atlas — kechaning asosiy tusi.</figcaption>
          </figure>
        </div>
        <blockquote className="uz-pull">
          <span className="uz-pull-mark" aria-hidden="true">“</span>
          <q>Ikki oila — bir dasturxon. Bir duo — ikki qalb.</q>
          <cite>— {inv.eventLabel}, {date.month} {date.year}</cite>
        </blockquote>
      </section>

      {/* ============================ 08 · PHOTO STRIP ============================ */}
      <section id="uz-lavha" className="uz-strip" data-folio="08">
        <div className="uz-strip-track">
          <div className="uz-strip-intro">
            <div className="uz-sec-head"><span className="uz-sec-no">08</span><span className="uz-kick">Fotolavha</span></div>
            <h2 className="uz-h2">Kechaning <i>ranglari</i></h2>
            <p className="uz-small">Pushti atirgul, krem atlas, shampan oltini. Suring →</p>
          </div>
          {[1, 3, 4, 2, 5].map((k, i) => (
            <figure key={k} className={`uz-strip-item s${i}`}>
              <div className="uz-strip-ph"><Photo src={G(k)} w={900} alt="" /></div>
              <figcaption><b>{String(i + 4).padStart(2, '0')}</b>{['Uzuk', 'Atirgullar', 'Qadahlar', 'Atlas', 'Shampan'][i]}</figcaption>
            </figure>
          ))}
        </div>
        <div className="uz-strip-bar" aria-hidden="true"><i /></div>
      </section>

      {/* ============================ 12 · DATE IS A SECRET ============================ */}
      <section id="uz-sana" className="uz-sana" data-folio="12">
        <div className="uz-sana-bg" aria-hidden="true"><Photo src={PHOTOS.pinkSilk} w={1800} alt="" data-speed=".3" /></div>
        <div className="uz-sana-grid">
          <div className="uz-sana-text">
            <div className="uz-sec-head"><span className="uz-sec-no">12</span><span className="uz-kick">Eksklyuziv</span></div>
            <h2 className="uz-h2 uz-rv">Sana — <i>sir</i></h2>
            <p className="uz-deck uz-rv">{revealed ? 'Endi siz ham bilasiz. Bu kunni kalendaringizda belgilab qo\'ying.' : 'Kechaning sanasini birinchi bo\'lib bilib oling: oltin qatlamni barmog\'ingiz bilan tirnang.'}</p>
          </div>
          <div className="uz-sana-card uz-rv">
            <ScratchCard cover={PHOTOS.goldFoil} coverColor="#c9a24b" hint="Sanani tirnab oching" brush={26} threshold={.5} storeKey={scratchKey} onDone={onReveal} revealed={preview || embed || revealed} className="uz-scratch">
              <div className="uz-date">
                <span className="uz-date-kick">{date.weekday}</span>
                <b className="uz-date-day">{date.dd}</b>
                <div className="uz-date-meta">
                  <span className="uz-date-month">{date.month}</span>
                  <span className="uz-date-rule" />
                  <span className="uz-date-time">{date.year} · soat {date.time}</span>
                </div>
                <span className="uz-date-sheen" aria-hidden="true" />
              </div>
            </ScratchCard>
            {!revealed && <p className="uz-scratch-hint" aria-hidden="true"><span className="uz-finger" />Barmog'ingiz bilan tirnang</p>}
          </div>
          {revealed && (
            <div className="uz-after">
              {f.countdown !== false && <><span className="uz-kick">Kechagacha qoldi</span><Countdown datetime={inv.datetime} /></>}
            </div>
          )}
        </div>
      </section>

      {/* ============================ 16 · DUO (editorial pull-quote) ============================ */}
      <section id="uz-duo" className="uz-duo" data-folio="16">
        <div className="uz-duo-grid">
          <div className="uz-duo-text">
            <div className="uz-sec-head"><span className="uz-sec-no">16</span><span className="uz-kick">Oq fotiha</span></div>
            <h2 className="uz-h2 uz-rv">Duo — <i>bosh sovg'a</i></h2>
            <blockquote className="uz-quote">
              <span className="uz-quote-mark" aria-hidden="true">“</span>
              <p className="uz-quote-t">{DUO.split(' ').map((w, i) => <span key={i} className="uz-qw">{w} </span>)}</p>
              <cite>— Oqsoqollar duosidan</cite>
            </blockquote>
            <div className="uz-duo-cols uz-rv">
              <p><span className="uz-duo-cap" aria-hidden="true">O</span>q fotiha — o'zbek xonadonidagi eng aziz lahzalardan biri. Oqsoqollar duo qiladi, non sindiriladi va shu kundan ikki oila quda bo'ladi.</p>
              <p>Bu kecha {n1}{n2 ? ` va ${n2}` : ''} uchun yangi sahifa ochiladi. Sizning duongiz bu sahifaning birinchi satri bo'lsin.</p>
            </div>
          </div>
          <figure className="uz-duo-fig">
            <div className="uz-clip"><Photo src={G(3)} w={1000} alt="Pushti atirgullar" /></div>
            <figcaption className="uz-cap"><b>5</b> Non va atirgul — qudalik ramzi.</figcaption>
          </figure>
        </div>
      </section>

      {/* ============================ 18 · VENUE ============================ */}
      <section id="uz-manzil" className="uz-manzil" data-folio="18">
        <div className="uz-sec-head"><span className="uz-sec-no">18</span><span className="uz-kick">Manzil</span></div>
        <hr className="uz-rule" />
        <div className="uz-manzil-grid">
          <div className="uz-manzil-text">
            <h2 className="uz-venue uz-rv">{inv.venue.name}</h2>
            <p className="uz-addr uz-rv">{inv.venue.address}</p>
            <dl className="uz-facts uz-rv">
              <div><dt>Kun</dt><dd>{revealed ? `${date.weekday}, ${date.day}-${date.month}` : 'Sir — 12-sahifa'}</dd></div>
              <div><dt>Boshlanishi</dt><dd>{date.time}</dd></div>
              <div><dt>Davomiyligi</dt><dd>{inv.durationHours || 4} soat</dd></div>
            </dl>
            <figure className="uz-manzil-fig uz-clip"><Photo src={G(4)} w={900} alt="Pushti lentali shampan qadahlari" /></figure>
            <p className="uz-cap"><b>6</b> Qadahlar tayyor — faqat sizni kutmoqda.</p>
          </div>
          <div className="uz-manzil-map uz-rv">
            <MapCard inv={inv} />
            <CalendarButton inv={inv} className="uz-cal" />
          </div>
        </div>
      </section>

      {/* ============================ 20 · RSVP COUPON ============================ */}
      {f.rsvp !== false && (
        <section id="uz-kupon" className="uz-kupon" data-folio="20">
          <div className="uz-coupon uz-rv">
            <span className="uz-scissors" aria-hidden="true">
              <svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M8.1 7.9 20 18M8.1 16.1 20 6" /></svg>
            </span>
            <div className="uz-coupon-stub" aria-hidden="true">
              <span>Kesib oling</span>
              <Barcode code={code + 'R'} />
            </div>
            <div className="uz-coupon-main">
              <div className="uz-coupon-top"><span>Javob kuponi</span><span>№ {issue} · {date.year}</span></div>
              <h2 className="uz-coupon-h">Shu sonning <i>mehmoni</i> bo'ling</h2>
              <p className="uz-small">Kuponni to'ldiring va tugmani bosib turing — javobingiz mezbonlarga yetib boradi.</p>
              <Rsvp inv={inv} confettiColors={['#b0546a', '#c9a24b', '#f4e9e4', '#2b1d22']} className="uz-rsvp" />
            </div>
          </div>
        </section>
      )}

      {/* ============================ 22 · LETTERS TO EDITOR ============================ */}
      {f.wishes !== false && (
        <section id="uz-maktublar" className="uz-wishes" data-folio="22">
          <div className="uz-wishes-grid">
            <div>
              <div className="uz-sec-head"><span className="uz-sec-no">22</span><span className="uz-kick">O'quvchilar sahifasi</span></div>
              <h2 className="uz-h2 uz-rv">Tahririyatga <i>maktublar</i></h2>
              <p className="uz-deck uz-rv">Kelin-kuyovga tilagingizni yozing. Eng samimiy maktublar kecha davomida o'qib eshittiriladi.</p>
            </div>
            <WishStack inv={inv} initial={inv.demo ? SAMPLE_WISHES : []} className="uz-wish" />
          </div>
        </section>
      )}

      {/* ============================ ENDING ============================ */}
      <section className="uz-end" data-folio="24">
        <div className="uz-end-photo"><Photo src={G(5)} w={1800} alt="Qadahga quyilayotgan shampan" /></div>
        <div className="uz-end-scrim" aria-hidden="true" />
        <div className="uz-end-in">
          <span className="uz-kick">So'nggi sahifa</span>
          <p className="uz-end-word">Ko'rishguncha</p>
          <p className="uz-end-names">{inv.names.join(' & ')}</p>
          <div className="uz-end-foot">
            <span>{inv.eventLabel} · {inv.venue.name}</span>
            <Barcode code={code + 'E'} className="light" />
          </div>
        </div>
      </section>
      <InviteCredit inv={inv} className="uz-credit" />
    </div>
  )
}
