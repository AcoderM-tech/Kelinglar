import { useEffect, useRef, useState } from 'react'
import { CalendarButton, FlipClock, HoldButton, MapCard } from './fx.jsx'
import { MUSIC } from '../data/music.js'
import './showcases.css'

const tracks = Object.entries(MUSIC)
const stamp = n => `${Math.floor(n / 60)}:${String(Math.floor(n % 60)).padStart(2, '0')}`
const demo = { slug: 'landing-demo', names: ['Jasurbek', 'Malika'], eventLabel: "Nikoh to'yi", datetime: '2026-11-21T18:00', durationHours: 4, venue: { name: 'Gulshan to‘yxonasi', address: 'Toshkent, Chilonzor tumani', lat: 41.2856, lng: 69.2034 } }
const features = [
  { id: 'guests', tab: 'Javoblar', title: 'Har bir javob — sizning qo‘lingizda.', text: 'Kim keladi, necha kishi keladi, qanday tilak qoldirildi — barchasi Telegram’ingizga yetib boradi.' },
  { id: 'rsvp', tab: 'Tasdiqlash', title: 'Bir teginish. Bir quvonchli javob.', text: 'Mehmoningiz kelishini taklifnomaning o‘zida tasdiqlaydi. Tugmani bosib ushlab, sinab ko‘ring.' },
  { id: 'countdown', tab: 'Sanoq', title: 'Kutilgan kungacha, har soniya.', text: 'Jonli sanoq bayramingiz yaqinlashayotganini eslatib turadi. Sana va vaqtni o‘zingiz belgilaysiz.' },
  { id: 'map', tab: 'Manzil', title: 'Manzil aniq. Uchrashuv yaqin.', text: 'Mehmon xaritani ochib, to‘g‘ri manzilga yo‘l oladi. Tadbirni kalendarga ham qo‘shishi mumkin.' },
  { id: 'music', tab: 'Musiqa', title: 'Sizga xos kayfiyat. Siz tanlagan kuy.', text: 'Klassik ohangdan sokin fortepianogacha — bayramingizga mos musiqani tinglab tanlang.' },
]

function Icon({ name }) {
  const shapes = {
    play: <path d="m9 5 11 7-11 7Z" fill="currentColor" stroke="none" />,
    pause: <><path d="M8 5v14M16 5v14" strokeWidth="4" /></>,
    next: <><path d="m5 6 10 6-10 6Z" fill="currentColor" stroke="none" /><path d="M18 6v12" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    arrow: <path d="M5 19 19 5M5 5h14v14" />,
    guests: <><path d="M4 4h16v12H9l-5 4Z" /><path d="M8 8h8M8 12h5" /></>,
    rsvp: <path d="M20 5c-3-3-6-1-8 1-2-2-5-4-8-1-4 5 3 10 8 14 5-4 12-9 8-14Z" />,
    countdown: <><circle cx="12" cy="12" r="9" /><path d="M12 6v6l4 3" /></>,
    map: <><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" /><circle cx="12" cy="10" r="2" /></>,
    music: <><path d="M9 18V5l11-2v13M9 9l11-2" /><ellipse cx="6" cy="18" rx="3" ry="2" /><ellipse cx="17" cy="16" rx="3" ry="2" /></>,
  }
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{shapes[name]}</svg>
}

export function FeatureShowcase({ GuestDemo }) {
  const [active, setActive] = useState(0)
  const [confirmed, setConfirmed] = useState(false)
  const [automatic, setAutomatic] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [visible, setVisible] = useState(false)
  const [progress, setProgress] = useState(0)
  const section = useRef(null)
  const tabs = useRef([])
  const f = features[active]
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .3 })
    observer.observe(section.current)
    return () => observer.disconnect()
  }, [])
  useEffect(() => { setProgress(0) }, [active])
  useEffect(() => {
    if (!automatic || hovered || focused || !visible) return
    const timer = setInterval(() => {
      if (!document.hidden) setProgress(value => Math.min(1, value + 1 / 90))
    }, 100)
    return () => clearInterval(timer)
  }, [automatic, hovered, focused, visible])
  useEffect(() => {
    if (progress >= 1) setActive(value => (value + 1) % features.length)
  }, [progress])
  const choose = index => { setActive(index); setAutomatic(false); setProgress(0) }
  const keyChange = (event, i) => {
    let index
    if (event.key === 'ArrowRight') index = (i + 1) % features.length
    if (event.key === 'ArrowLeft') index = (i + features.length - 1) % features.length
    if (event.key === 'Home') index = 0
    if (event.key === 'End') index = features.length - 1
    if (index === undefined) return
    event.preventDefault(); choose(index); tabs.current[index]?.focus()
  }
  return <section ref={section} className="ks-section" id="funksiyalar" aria-labelledby="ks-title">
    <div className="ks-layout">
      <figure className="ks-photograph"><img src="/images/invitation-editorial.jpg" alt="Nafis naqshli taklifnoma, bordo lenta va mum muhr" loading="lazy" width="900" height="1200" /><figcaption><span className="ks-photo-eyebrow">TAKLIFNOMADAN KO‘PROQ</span><h2 id="ks-title">Go‘zal<br />ko‘rinish.<br /><em>O‘ylangan har bir detal.</em></h2><p>Mehmonlaringiz uchun yoqimli taassurot.<br />Siz uchun esa hammasi bir joyda.</p></figcaption></figure>
      <div className="ks-experience" onFocusCapture={event => setFocused(!event.target.closest('.ks-tour-toggle'))} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false) }}>
        <div className="ks-tour-heading"><span>BITTA TAKLIFNOMA. BESH IMKONIYAT.</span><button type="button" className="ks-tour-toggle" aria-label={automatic ? 'Avtomatik namoyishni to‘xtatish' : 'Avtomatik namoyishni boshlash'} aria-pressed={automatic} onClick={() => { setAutomatic(value => !value); setProgress(0) }}><Icon name={automatic ? 'pause' : 'play'} /><span>{automatic ? 'Avtonamoyish' : 'Namoyishni boshlash'}</span></button></div>
        <div className="ks-tabs" role="tablist" aria-label="Taklifnoma imkoniyatlari">{features.map((item, i) => <button key={item.id} id={`ks-tab-${item.id}`} ref={el => { tabs.current[i] = el }} role="tab" type="button" aria-selected={i === active} aria-controls="ks-panel" tabIndex={i === active ? 0 : -1} onClick={() => choose(i)} onKeyDown={event => keyChange(event, i)}><span className="ks-story-icon"><Icon name={item.id} /></span><span>{item.tab}</span><span className="ks-story-progress" aria-hidden="true"><i style={{ transform: `scaleX(${i < active ? 1 : i === active ? progress : 0})` }} /></span></button>)}</div>
        <div className="ks-panel" role="tabpanel" id="ks-panel" aria-labelledby={`ks-tab-${f.id}`} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onPointerDown={() => setAutomatic(false)}>
          <div className="ks-panel-copy" key={f.id}><h3>{f.title}</h3><p>{f.text}</p></div>
          <div className={`ks-demo ks-demo-${f.id}`}>
            {f.id === 'guests' && <GuestDemo />}
            {f.id === 'rsvp' && <div className="ks-rsvp"><span className="ks-demo-label">JASURBEK & MALIKA</span><p>Quvonchimizga sherik bo‘lasizmi?</p>{confirmed ? <div className="ks-confirmed" role="status"><Icon name="check" /><b>Sizni kutamiz!</b><button type="button" onClick={() => setConfirmed(false)}>Qayta sinash</button></div> : <HoldButton label="Albatta, kelaman" hint="Bosib ushlab turing" onConfirm={() => setConfirmed(true)} colors={['#832e40', '#c8a165', '#17131a', '#f6f1ea']} />}</div>}
            {f.id === 'countdown' && <div className="ks-countdown"><span className="ks-demo-label">21 NOYABR · 18:00</span><FlipClock datetime={demo.datetime} /><p>Birgalikda yangi hikoya boshlanadi.</p></div>}
            {f.id === 'map' && <div className="ks-map"><MapCard inv={demo} /><CalendarButton inv={demo} /></div>}
            {f.id === 'music' && <a className="ks-record-link" href="#kuylar"><span className="ks-record" aria-hidden="true"><i>k</i></span><span>Kuylar to‘plamini tinglash <Icon name="arrow" /></span></a>}
          </div>
        </div>
        <div className="ks-experience-foot"><span><i />Jonli namuna</span><a href="/i/namuna-muhr" target="_blank" rel="noopener noreferrer">Taklifnomani ochish <Icon name="arrow" /></a></div>
      </div>
    </div>
  </section>
}

const groups = [
  { id: 'all', name: 'Barchasi' },
  { id: 'wedding', name: 'To‘y', keys: ['wedding-canon', 'engagement-nocturne', 'nahor-spring', 'romantic-traumerei'] },
  { id: 'family', name: 'Sokin', keys: ['lullaby', 'jubilee-waltz', 'iftar-steppes', 'uplifting-morning'] },
  { id: 'party', name: 'Bayram', keys: ['girls-party', 'royal-hornpipe', 'birthday-party', 'graduation-egmont'] },
]

export function MusicShowcase({ chosen, setChosen }) {
  const audio = useRef(null), request = useRef(0), list = useRef(null)
  const [active, setActive] = useState(chosen || tracks[0][0])
  const [playing, setPlaying] = useState(false)
  const [category, setCategory] = useState('all')
  const [elapsed, setElapsed] = useState(0)
  const [duration, setDuration] = useState(0)
  const [error, setError] = useState('')
  const current = MUSIC[active]
  const selectedGroup = groups.find(g => g.id === category)
  const filtered = tracks.filter(([id]) => !selectedGroup.keys || selectedGroup.keys.includes(id))
  useEffect(() => {
    const player = new Audio(); player.preload = 'metadata'; audio.current = player
    const time = () => setElapsed(player.currentTime)
    const metadata = () => setDuration(Number.isFinite(player.duration) ? player.duration : 0)
    const ended = () => { setPlaying(false); setElapsed(0) }
    const pause = () => setPlaying(false)
    player.addEventListener('timeupdate', time); player.addEventListener('loadedmetadata', metadata)
    player.addEventListener('ended', ended); player.addEventListener('pause', pause)
    return () => { request.current++; player.pause(); player.removeEventListener('timeupdate', time); player.removeEventListener('loadedmetadata', metadata); player.removeEventListener('ended', ended); player.removeEventListener('pause', pause); player.removeAttribute('src'); player.load() }
  }, [])
  const play = async id => {
    const player = audio.current
    if (!player) return
    const ticket = ++request.current
    setError('')
    if (id === active && !player.paused) { player.pause(); return }
    if (!player.src.endsWith(`/${id}.mp3`)) { player.src = `/music/${id}.mp3`; setElapsed(0); setDuration(0) }
    setActive(id)
    try { await player.play(); if (ticket === request.current) setPlaying(true) }
    catch (err) { if (ticket === request.current && err.name !== 'AbortError') { setPlaying(false); setError('Kuy yuklanmadi. Yana bir marta urinib ko‘ring.') } }
  }
  const seek = event => { const value = Number(event.target.value); if (audio.current?.readyState > 0) { audio.current.currentTime = value; setElapsed(value) } }
  const length = duration || current.sec
  return <section className="km-section" id="kuylar" aria-labelledby="km-title">
    <header className="ks-heading"><div><p className="ks-eyebrow">BAYRAMINGIZNING OHANGI</p><h2 id="km-title">Ba’zi lahzalar<br /><em>musiqa bilan esda qoladi.</em></h2></div><p>Avval tinglang, keyin o‘zingiznikini tanlang.{' '}<br />Taklifnomangiz shu ohangda ochiladi.</p></header>
    <div className={`km-player ${playing ? 'is-playing' : ''}`}>
      <div className="km-listening">
        <div className="km-art">
          <div className="km-edition"><span>KELINGLAR SESSIONS</span><span>UNUTILMAS ONLAR UCHUN</span></div>
          <div className="km-album">
            <div className="km-vinyl" aria-hidden="true"><div className="km-vinyl-spin"><div className="km-vinyl-label"><span>KELINGLAR</span><i>k</i><small>YURAKDAN</small></div></div></div>
            <figure className="km-sleeve"><img src="/images/turntable-editorial.jpg" alt="Kelinglar kuylar to‘plami: yog‘och patefon va vinil plastinka" loading="lazy" width="1200" height="900" /><figcaption><span>Unutilmas lahzalar uchun.</span><b>the wedding collection</b></figcaption></figure>
          </div>
          <div className="km-deck-caption"><span className="km-equalizer" aria-hidden="true">{[0, 1, 2, 3, 4].map(i => <i key={i} style={{ '--bar': i }} />)}</span><span>{playing ? 'Sizning lahzangiz yangramoqda' : 'Har bir hikoyaning o‘z ohangi bor'}</span><span className="km-disc-mark" aria-hidden="true">♪</span></div>
        </div>
        <div className="km-controls">
          <div className="km-now"><div><span>{playing ? 'HOZIR YANGRAMOQDA' : 'TINGLAB KO‘RING'}</span><h3>{current.title}</h3><p>{current.mood}</p></div><button className="km-main-play" type="button" onClick={() => play(active)} aria-label={playing ? 'Musiqani to‘xtatish' : 'Musiqani tinglash'} aria-pressed={playing}><Icon name={playing ? 'pause' : 'play'} /></button><button className="km-next" type="button" onClick={() => play(tracks[(tracks.findIndex(([id]) => id === active) + 1) % tracks.length][0])} aria-label="Keyingi kuy"><Icon name="next" /></button></div>
          <div className="km-timeline"><time>{stamp(elapsed)}</time><input type="range" min="0" max={length} value={Math.min(elapsed, length)} step="0.1" onChange={seek} aria-label="Ijro vaqtini o‘zgartirish" style={{ '--progress': `${Math.min(100, elapsed / length * 100)}%` }} /><time>{stamp(length)}</time></div>
          <p className="km-credit">{current.author}{current.credit && <> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a></>}</p>
          {error && <p className="km-error" role="alert">{error}</p>}
        </div>
      </div>
      <div className="km-library">
        <div className="km-library-heading"><h3>Kuylar to‘plami</h3><span>Tinglang va tanlang</span></div>
        <div className="km-filters" role="group" aria-label="Musiqa turini tanlash">{groups.map(g => <button key={g.id} type="button" aria-pressed={category === g.id} onClick={() => { setCategory(g.id); if (list.current) list.current.scrollTop = 0 }}>{g.name}</button>)}</div>
        <ol className="km-tracks" ref={list} data-lenis-prevent tabIndex="0" aria-label="Tinglash va tanlash uchun kuylar">{filtered.map(([id, track]) => <li className={`km-track ${active === id && playing ? 'is-playing' : ''} ${chosen === id ? 'is-chosen' : ''}`} key={id}>
          <button className="km-track-play" type="button" onClick={() => play(id)} aria-label={`${track.title}: ${active === id && playing ? 'to‘xtatish' : 'tinglash'}`}><Icon name={active === id && playing ? 'pause' : 'play'} /></button>
          <div className="km-track-copy"><b>{track.title}</b><span>{track.mood}</span></div><time>{stamp(track.sec)}</time>
          <button className="km-track-select" type="button" onClick={() => setChosen(id)} aria-pressed={chosen === id} aria-label={`${track.title}: ${chosen === id ? 'tanlangan' : 'tanlash'}`} title={chosen === id ? 'Tanlangan' : 'Taklifnoma uchun tanlash'}>{chosen === id ? <Icon name="check" /> : <span>+</span>}</button>
        </li>)}</ol>
        <div className="km-selection" role="status"><Icon name="check" /><div><span>TAKLIFNOMANGIZ UCHUN</span><b>{MUSIC[chosen]?.title || 'Kuy tanlang'}</b></div></div>
      </div>
    </div>
    <p className="km-note">O‘zingizga qadrli qo‘shiq bormi? <span>Premium tarifda o‘z musiqangizni ham qo‘shishingiz mumkin.</span></p>
  </section>
}
