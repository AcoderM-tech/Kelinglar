import { useEffect, useMemo, useRef, useState } from 'react'
import './nafis.css'
import { formatDate, MONTHS, toInstant } from '../lib/date.js'
import { SAMPLE_WISHES } from '../data/invitations.js'
import {
  CalendarButton, Grain, InviteCredit, MapCard, Photo, Rsvp, WishStack,
  gfonts, gsap, img, isLite, reduceMotion, ScrollTrigger, SplitText, useFonts, useGateState, useIso, useMusic, useSmoothScroll,
} from '../components/fx.jsx'

/*
 * Nafis — moda jurnalining to'y soni (editorial minimalizm).
 * Gate: jurnal muqovasi — varaq chap qirrasidan 3D ochiladi.
 * Imzo effektlari: surat ichiga joylangan ulkan ismlar, sekin clip-path ochilishlar,
 * gorizontal "kontakt varaq" plyonkasi (qalam bilan belgilangan kadr), kalendar sahifasida
 * kun siyoh bilan aylantiriladi.
 * Rasmlar shablonda qotirilgan (Unsplash, tekshirilgan).
 */

const U = (id) => `https://images.unsplash.com/photo-${id}`
const P = {
  veil: U('1529635322560-e767888a1583'),
  bride: U('1614750880774-6e5cb149607b'),
  embrace: U('1519741196428-6a2175fa2557'),
  hands: U('1520854221256-17451cc331bf'),
  ring: U('1595662000432-f8cdba893fa4'),
  rose: U('1617872051806-e9e08b70d3af'),
  arrangement: U('1523454131402-131223cdd00e'),
  petal: U('1560238786-aa5717f6ba63'),
  bouquet: U('1509449764226-63afec1c342a'),
  curtain: U('1615164825769-b9bbba2906e9'),
  street: U('1504227986464-b07ae4f486f4'),
  shoes: U('1707294285115-bbbef91a6f7c'),
}

const FRAMES = [
  { src: P.bride, no: '12A', t: 'Oq libos' },
  { src: P.hands, no: '13A', t: 'Qo‘llar' },
  { src: P.petal, no: '14A', t: 'Oq gul', pick: true },
  { src: P.ring, no: '15A', t: 'Uzuk' },
  { src: P.street, no: '16A', t: 'Birga' },
  { src: P.shoes, no: '17A', t: 'Tong' },
]

const FONTS = gfonts('Instrument+Serif:ital@0;1', 'Manrope:wght@400;500;600')
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX']
const WD = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya']
const cap = s => s.charAt(0).toUpperCase() + s.slice(1)

/** Ulkan ismlarni konteyner kengligiga sig'diradi (uzun ism ham bir qatorda qoladi). */
function useFit(scope, deps) {
  useIso(() => {
    const el = scope.current
    if (!el) return
    const run = () => el.querySelectorAll('[data-fit]').forEach(n => {
      const box = n.parentElement.clientWidth
      const max = Math.min(+n.dataset.fit, box * 0.46, innerHeight * 0.24)
      n.style.fontSize = `${max}px`
      const w = n.scrollWidth
      if (w > box) n.style.fontSize = `${Math.max(26, Math.floor(max * (box / w) * 0.97))}px`
    })
    run()
    document.fonts?.ready.then(run)
    const ro = new ResizeObserver(run)
    ro.observe(el)
    return () => ro.disconnect()
  }, deps)
}

function remain(target) {
  const ms = Math.max(0, target - Date.now())
  return { done: ms === 0, d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60 }
}

function Countdown({ datetime }) {
  const target = toInstant(datetime).getTime()
  const [t, setT] = useState(() => remain(target))
  useEffect(() => { const id = setInterval(() => setT(remain(target)), 1000); return () => clearInterval(id) }, [target])
  if (t.done) return <p className="nf-done">Tantana bo‘lib o‘tdi. Tashrifingiz uchun rahmat.</p>
  const u = [[t.d, 'kun'], [t.h, 'soat'], [t.m, 'daqiqa'], [t.s, 'soniya']]
  return (
    <div className="nf-count" role="timer" aria-label={`${t.d} kun ${t.h} soat ${t.m} daqiqa qoldi`}>
      {u.map(([v, l]) => <div key={l}><b>{String(v).padStart(2, '0')}</b><span>{l}</span></div>)}
    </div>
  )
}

/** Jurnal sahifasidagi oy kalendari — to'y kuni siyoh bilan aylantiriladi. */
function CalendarPage({ datetime }) {
  const [y, m, d] = datetime.split('T')[0].split('-').map(Number)
  const first = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate()
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
  return (
    <div className="nf-cal">
      <div className="nf-cal-head">
        <span className="nf-cal-m">{cap(MONTHS[m - 1])}</span>
        <span className="nf-cal-y">{y}</span>
      </div>
      <div className="nf-cal-grid" role="grid" aria-label={`${d}-${MONTHS[m - 1]} ${y}`}>
        {WD.map(w => <span key={w} className="nf-cal-wd">{w}</span>)}
        {cells.map((c, i) => (
          <span key={i} className={`nf-cal-c ${c === d ? 'is-day' : ''}`}>
            {c}
            {c === d && (
              <svg className="nf-ink" viewBox="0 0 86 62" aria-hidden="true">
                <path d="M9 33 C 6 15, 30 5, 52 8 C 74 11, 84 28, 73 43 C 62 57, 30 58, 15 48 C 4 40, 9 21, 30 13 C 38 10, 47 10, 55 12" />
              </svg>
            )}
          </span>
        ))}
      </div>
    </div>
  )
}

function SoundButton({ music }) {
  if (!music.has) return null
  return (
    <button type="button" className={`nf-sound ${music.playing ? 'on' : ''}`} onClick={music.toggle}
      aria-label={music.playing ? "Musiqani to'xtatish" : 'Musiqani yoqish'}>
      <span className="nf-eq" aria-hidden="true"><i /><i /><i /><i /></span>
      <span>{music.playing ? 'Musiqa' : 'Ovoz'}</span>
    </button>
  )
}

export default function Nafis({ inv, preview = false, embed = false }) {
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
  const namesKey = inv.names.join('|')
  const feat = inv.features || {}
  const showRsvp = feat.rsvp !== false
  const showWish = feat.wishes !== false
  const showCount = feat.countdown !== false
  const issue = `${f.dd}.${f.mm}.${f.year}`

  // bo'lim raqamlari: yashirilgan bo'limlar sanoqni buzmaydi
  const order = ['letter', 'sheet', 'verse', 'date', 'venue', showRsvp && 'rsvp', showWish && 'wish'].filter(Boolean)
  const no = k => ROMAN[order.indexOf(k)]

  useFit(root, [namesKey])

  /* ---------------- gate: muqova varag'i ochiladi ---------------- */
  const openGate = () => {
    if (busy.current) return
    busy.current = true
    music.play()
    const el = gate.current
    if (!el || reduceMotion()) { setOpen(true); setGateOn(false); return }
    const q = gsap.utils.selector(el)
    const tl = gsap.timeline({ defaults: { ease: 'power3.inOut' } })
    tl.to(q('.nf-g-cta, .nf-g-lines'), { autoAlpha: 0, y: 10, duration: 0.45, stagger: 0.05 }, 0)
      .to(q('.nf-g-page'), { rotationY: -108, duration: 1.5, ease: 'power2.inOut' }, 0.2)
      .to(q('.nf-g-shade'), { opacity: 0.55, duration: 0.8, ease: 'power1.in' }, 0.2)
      .to(q('.nf-g-shade'), { opacity: 0, duration: 0.6 }, 1.0)
      .call(() => setOpen(true), null, 1.15)
      .to(el, { autoAlpha: 0, duration: 0.6, ease: 'power1.out', onComplete: () => setGateOn(false) }, 1.35)
  }

  /* ---------------- hero kirish animatsiyasi ---------------- */
  useIso(() => {
    const el = root.current
    if (!open || !el || reduceMotion()) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: preview ? 0.15 : 0.1 })
      tl.from('.nf-hero .nf-line > *', { yPercent: 108, duration: 1.4, ease: 'power4.out', stagger: 0.12 }, 0)
        .from('.nf-hero .nf-fade', { autoAlpha: 0, y: 12, duration: 1.1, ease: 'power3.out', stagger: 0.08 }, 0.5)
        .from('.nf-hero-rule', { scaleX: 0, duration: 1.4, ease: 'power3.inOut' }, 0.3)
        .from('.nf-hero-ph', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.8, ease: 'power3.inOut' }, 0.25)
    }, el)
    return () => ctx.revert()
  }, [open, namesKey])

  /* ---------------- skroll xoreografiyasi ---------------- */
  useIso(() => {
    const el = root.current
    if (!el || reduceMotion()) return
    const lite = isLite()
    const ctx = gsap.context(() => {
      // sekin clip-path ochilishlari
      gsap.utils.toArray('.nf-wipe').forEach((w) => {
        const dir = w.dataset.dir || 'up'
        const from = { up: 'inset(100% 0% 0% 0%)', left: 'inset(0% 100% 0% 0%)', right: 'inset(0% 0% 0% 100%)' }[dir]
        gsap.fromTo(w, { clipPath: from }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.8, ease: 'power3.inOut', scrollTrigger: { trigger: w, start: 'top 82%', once: true } })
        const im = w.querySelector('img')
        if (im && !lite) gsap.fromTo(im, { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: w, start: 'top bottom', end: 'bottom top', scrub: true } })
      })

      // matn qatorlari ko'tarilib chiqadi
      gsap.utils.toArray('.nf-rv').forEach((n) => {
        gsap.from(n, { y: 34, autoAlpha: 0, duration: 1.3, ease: 'power3.out', scrollTrigger: { trigger: n, start: 'top 88%', once: true } })
      })
      gsap.utils.toArray('.nf-kick i').forEach((r) => {
        gsap.from(r, { scaleX: 0, duration: 1.4, ease: 'power3.inOut', scrollTrigger: { trigger: r, start: 'top 92%', once: true } })
      })

      // she'riy satrlar — qatorma-qator
      const verse = el.querySelector('.nf-verse-t')
      if (verse) {
        const split = SplitText.create(verse, { type: 'lines', mask: 'lines', linesClass: 'nf-vl' })
        gsap.from(split.lines, { yPercent: 105, duration: 1.3, ease: 'power4.out', stagger: 0.14, scrollTrigger: { trigger: verse, start: 'top 78%', once: true } })
      }

      // kontakt varaq — gorizontal plyonka (pin)
      const track = el.querySelector('.nf-strip')
      if (track) {
        const dist = () => Math.max(0, track.scrollWidth - innerWidth + 32)
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: '.nf-sheet', start: 'top top', end: () => `+=${dist() * 1.1}`, pin: '.nf-sheet-pin', scrub: 0.7, anticipatePin: 1, invalidateOnRefresh: true },
        })
        // qalam doirasi tanlangan kadr ekran markaziga kelganda chiziladi
        const pick = track.querySelector('.nf-frame.pick')
        const at = pick ? gsap.utils.clamp(0, 0.8, (pick.offsetLeft + pick.offsetWidth / 2 - innerWidth / 2) / (dist() || 1) - 0.1) : 0.3
        tl.to(track, { x: () => -dist(), duration: 1 })
          .fromTo('.nf-grease path', { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.16, ease: 'power1.inOut' }, at)
          .from('.nf-grease-note', { autoAlpha: 0, x: -8, duration: 0.06 }, at + 0.14)
          .to('.nf-sheet-bar i', { scaleX: 1, duration: 1 }, 0)
      }

      // kalendar: kun siyoh bilan aylantiriladi
      gsap.fromTo('.nf-ink path', { drawSVG: '0%' }, { drawSVG: '100%', duration: 1.6, ease: 'power2.inOut', scrollTrigger: { trigger: '.nf-cal', start: 'top 62%', once: true } })
      gsap.from('.nf-cal-c', { autoAlpha: 0, duration: 0.6, stagger: 0.012, ease: 'power1.out', scrollTrigger: { trigger: '.nf-cal', start: 'top 80%', once: true } })

      // yakun
      if (!lite) gsap.fromTo('.nf-end-bg img', { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.nf-end', start: 'top bottom', end: 'bottom bottom', scrub: true } })
      gsap.from('.nf-end-in > *', { y: 40, autoAlpha: 0, stagger: 0.14, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: '.nf-end', start: 'top 50%', once: true } })
    }, el)
    return () => ctx.revert()
  }, [])

  useEffect(() => { if (open) requestAnimationFrame(() => ScrollTrigger.refresh()) }, [open])

  const vars = useMemo(() => ({ '--nf-mask': `url(${img(P.veil, 1600)})`, '--nf-mask2': `url(${img(P.rose, 1600)})` }), [])

  return (
    <div ref={root} className={`invite t-nafis ${open ? 'is-open' : ''}`} style={vars}>
      {/* ============ GATE — jurnal muqovasi ============ */}
      {gateOn && (
        <div ref={gate} className="nf-g" role="dialog" aria-label="Taklifnoma muqovasi" onClick={openGate}>
          <div className="nf-g-page">
            <div className="nf-g-ph"><Photo src={P.veil} w={1400} eager alt="" /></div>
            <div className="nf-g-mast">NAFIS</div>
            <div className="nf-g-issue"><span>Maxsus son</span><span>{inv.eventLabel}</span><span>{issue}</span></div>
            <div className="nf-g-lines">
              <p className="nf-g-names"><em>{a}</em>{b && <><span> &amp; </span><em>{b}</em></>}</p>
              <p className="nf-g-sub">Sevgi haqidagi eng go‘zal hikoya — sizni ham shu sahifaga taklif qilamiz</p>
            </div>
            <button type="button" className="nf-g-cta" data-open onClick={(e) => { e.stopPropagation(); openGate() }}>
              <span>Sahifani ochish</span><i aria-hidden="true">→</i>
            </button>
            <span className="nf-g-shade" aria-hidden="true" />
          </div>
        </div>
      )}

      {/* ============ HERO — surat ichidagi ismlar ============ */}
      <header className="nf-hero">
        <div className="nf-hero-top nf-fade">
          <span>Taklifnoma</span>
          <span>№ {f.dd}{f.mm}</span>
        </div>
        <span className="nf-hero-rule" aria-hidden="true" />
        <p className="nf-hero-k nf-fade">{inv.hosts}{b ? ' farzandlari' : ''}</p>
        <h1 className="nf-names" key={namesKey} aria-label={inv.names.join(' va ')}>
          <span className="nf-line"><span className="nf-big" data-fit="230" data-text={a}>{a}</span></span>
          {b && <span className="nf-line nf-amp-l"><span className="nf-amp">&amp;</span></span>}
          {b && <span className="nf-line nf-line-r"><span className="nf-big alt" data-fit="230" data-text={b}>{b}</span></span>}
        </h1>
        <div className="nf-hero-foot">
          <div className="nf-hero-ph"><Photo src={P.bouquet} w={900} eager alt="Oq gullar" /></div>
          <div className="nf-hero-meta nf-fade">
            <p className="nf-hero-ev">{inv.eventLabel}</p>
            <p><b>{f.weekday}, {f.day}-{f.month}</b></p>
            <p>soat {f.time} · {inv.venue.name}</p>
          </div>
        </div>
        <span className="nf-side" aria-hidden="true">{inv.eventLabel} — {f.year}</span>
      </header>

      {/* ============ MAKTUB ============ */}
      <section className="nf-sec nf-letter">
        <div className="nf-letter-ph nf-wipe" data-dir="up"><Photo src={P.bride} w={1200} alt="Kelin" /></div>
        <div className="nf-letter-tx">
          <p className="nf-kick nf-rv"><b>{no('letter')}</b><i /><span>Maktub</span></p>
          <h2 className="nf-greet nf-rv">{inv.greeting || 'Qadrdonimiz'},</h2>
          <p className="nf-msg nf-rv"><span className="nf-drop" aria-hidden="true">{inv.message?.[0]}</span>{inv.message?.slice(1)}</p>
          <p className="nf-sign nf-rv"><span>Hurmat bilan,</span><b>{inv.hosts}</b></p>
        </div>
      </section>

      {/* ============ KONTAKT VARAQ — plyonka ============ */}
      <section className="nf-sheet" aria-label="Kontakt varaq">
        <div className="nf-sheet-pin">
          <div className="nf-sheet-head">
            <p className="nf-kick light"><b>{no('sheet')}</b><i /><span>Kontakt varaq</span></p>
            <h2 className="nf-h2 light">Bir umrga saqlanadigan <em>kadrlar</em></h2>
          </div>
          <div className="nf-strip">
            {FRAMES.map((fr) => (
              <figure key={fr.no} className={`nf-frame ${fr.pick ? 'pick' : ''}`}>
                <div className="nf-frame-ph"><Photo src={fr.src} w={700} alt={fr.t} /></div>
                <figcaption><span>{fr.no}</span><span>{fr.t}</span></figcaption>
                {fr.pick && (
                  <>
                    <svg className="nf-grease" viewBox="0 0 220 260" preserveAspectRatio="none" aria-hidden="true">
                      <path d="M30 40 C 70 6, 170 4, 200 44 C 224 90, 214 200, 186 230 C 150 262, 60 258, 28 222 C 2 180, 4 80, 40 34 C 60 14, 96 10, 120 12" />
                    </svg>
                    <span className="nf-grease-note">shu kadr ✓</span>
                  </>
                )}
              </figure>
            ))}
            <div className="nf-strip-end">
              <p>{a}{b ? ` & ${b}` : ''}</p>
              <span>{issue}</span>
            </div>
          </div>
          <div className="nf-sheet-foot">
            <div className="nf-sheet-bar" aria-hidden="true"><i /></div>
            <p className="nf-sheet-hint"><span>{FRAMES.length} kadr</span><span>Plyonka bo‘ylab suring</span></p>
          </div>
        </div>
      </section>

      {/* ============ SATRLAR ============ */}
      <section className="nf-sec nf-verse">
        <p className="nf-kick nf-rv"><b>{no('verse')}</b><i /><span>Satrlar</span></p>
        <div className="nf-verse-grid">
          <div className="nf-verse-ph a nf-wipe" data-dir="left"><Photo src={P.hands} w={900} alt="" /></div>
          <div className="nf-verse-tx">
            <p className="nf-verse-t"><span>Ikki taqdir — bitta yo‘l.</span> <span>Ikki yurak — bitta uy.</span></p>
            <p className="nf-verse-s nf-rv">Shu kunni eng yaqin insonlarimiz bilan bo‘lishmoqchimiz</p>
          </div>
          <div className="nf-verse-ph b nf-wipe" data-dir="right"><Photo src={P.ring} w={800} alt="" /></div>
        </div>
      </section>

      {/* ============ SANA ============ */}
      <section className="nf-sec nf-date">
        <p className="nf-kick nf-rv"><b>{no('date')}</b><i /><span>Sana</span></p>
        <div className="nf-date-grid">
          <CalendarPage datetime={inv.datetime} />
          <div className="nf-date-side">
            <p className="nf-date-big nf-rv">{f.weekday}<br /><em>soat {f.time}</em></p>
            {showCount && (
              <div className="nf-rv">
                <p className="nf-mini">To‘ygacha qoldi</p>
                <Countdown datetime={inv.datetime} />
              </div>
            )}
            <div className="nf-rv"><CalendarButton inv={inv} className="nf-calbtn" /></div>
          </div>
        </div>
      </section>

      {/* ============ MANZIL ============ */}
      <section className="nf-sec nf-venue">
        <p className="nf-kick nf-rv"><b>{no('venue')}</b><i /><span>Manzil</span></p>
        <div className="nf-venue-grid">
          <div className="nf-venue-tx">
            <h2 className="nf-h2 nf-rv">{inv.venue.name}</h2>
            <p className="nf-venue-a nf-rv">{inv.venue.address}</p>
            <div className="nf-venue-ph nf-wipe" data-dir="up"><Photo src={P.arrangement} w={900} alt="" /></div>
          </div>
          <div className="nf-rv"><MapCard inv={inv} className="nf-map" /></div>
        </div>
      </section>

      {/* ============ JAVOB ============ */}
      {showRsvp && (
        <section className="nf-sec nf-rsvp" id="nf-reply">
          <p className="nf-kick nf-rv"><b>{no('rsvp')}</b><i /><span>Javob</span></p>
          <div className="nf-rsvp-grid">
            <div>
              <h2 className="nf-rsvp-t nf-rv">R.S.V.P.</h2>
              <p className="nf-lead nf-rv">Joyingizni tayyorlab qo‘yishimiz uchun javobingizni oldindan bildiring.</p>
              <div className="nf-rsvp-ph nf-wipe" data-dir="left"><Photo src={P.curtain} w={900} alt="" /></div>
            </div>
            <div className="nf-card nf-rv"><Rsvp inv={inv} confettiColors={['#1f1f1c', '#b9a27a', '#f6f3ee', '#8a9a82']} className="nf-form" /></div>
          </div>
        </section>
      )}

      {/* ============ TILAKLAR ============ */}
      {showWish && (
        <section className="nf-sec nf-wish">
          <div className="nf-wish-head">
            <p className="nf-kick nf-rv"><b>{no('wish')}</b><i /><span>Tilaklar</span></p>
            <h2 className="nf-h2 nf-rv">Mehmonlar <em>daftari</em></h2>
            <p className="nf-lead nf-rv">Yosh oilaga bir og‘iz ezgu so‘z qoldiring — har bir tilak shu daftarda saqlanadi.</p>
          </div>
          <div className="nf-card nf-rv"><WishStack inv={inv} initial={inv.demo ? SAMPLE_WISHES : []} className="nf-wishes" /></div>
        </section>
      )}

      {/* ============ YAKUN ============ */}
      <section className="nf-end">
        <div className="nf-end-bg" aria-hidden="true"><Photo src={P.embrace} w={2000} /></div>
        <div className="nf-end-in">
          <p className="nf-end-k">Sizni kutamiz</p>
          <p className="nf-end-n">{a}{b && <><em> &amp; </em>{b}</>}</p>
          <p className="nf-end-d">{f.day}-{f.month}, {f.year} · {inv.venue.name}</p>
        </div>
      </section>

      <InviteCredit inv={inv} className="nf-credit" />
      <SoundButton music={music} />
      <Grain opacity={0.07} />
    </div>
  )
}
