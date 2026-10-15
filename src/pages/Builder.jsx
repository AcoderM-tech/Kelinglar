import { useEffect, useMemo, useRef, useState } from 'react'
import './builder.css'
import { PRICES, SITE } from '../config.js'
import { TEMPLATES } from '../templates/index.js'
import { FIELDS } from '../data/fields.js'
import { findInvitation } from '../data/invitations.js'
import { MUSIC } from '../data/music.js'
import { formatDate } from '../lib/date.js'

/*
 * "Taklifnoma yaratish" — sinab ko'rish va buyurtma bitta joyda.
 * Har bir maydon yozilayotganda o'ngdagi telefondagi haqiqiy shablon jonli yangilanadi
 * (iframe'ga postMessage orqali patch yuboriladi, InvitationPage uni qabul qiladi).
 */

const TPL = Object.entries(TEMPLATES)
const fmt = n => n.toLocaleString('ru-RU').replace(/\s/g, ' ')
const priceLabel = n => (n ? `${fmt(n)} so'm` : 'Bepul')
const DRAFT_KEY = 'kelinglar:builder'

const EMPTY = {
  names: ['', ''], hosts: '', greeting: '', message: '',
  date: '', time: '', venueName: '', venueAddress: '',
  extra: {}, program: [], timeline: [],
  cover: null, coverName: '',
  customer: '', phone: '', note: '',
}

const STEPS = [
  { id: 'tpl', title: 'Shablon' },
  { id: 'who', title: 'Kim uchun' },
  { id: 'when', title: 'Qachon va qayerda' },
  { id: 'text', title: 'Taklif matni' },
  { id: 'more', title: 'Tafsilotlar' },
  { id: 'media', title: 'Kuy va surat' },
  { id: 'order', title: 'Buyurtma' },
]

function loadDraft() {
  try { const d = JSON.parse(localStorage.getItem(DRAFT_KEY)); return d ? { ...EMPTY, ...d, cover: null } : EMPTY } catch { return EMPTY }
}

/** Formadagi ma'lumotdan shablonga yuboriladigan patch: faqat to'ldirilgan maydonlar. */
function buildPatch(f, tplKey, music) {
  const spec = FIELDS[tplKey]
  const demo = findInvitation(TEMPLATES[tplKey].demo)
  const p = { music }
  const names = f.names.slice(0, spec.names.length).map(s => s.trim())
  if (names.some(Boolean)) p.names = names.map((n, i) => n || demo.names[i] || '').filter(Boolean)
  if (spec.hosts && f.hosts.trim()) p.hosts = f.hosts
  if (!spec.hosts && names[0]) p.hosts = names[0]
  if (f.greeting.trim()) p.greeting = f.greeting
  if (f.message.trim()) p.message = f.message
  if (f.date || f.time) {
    const [d0, t0] = demo.datetime.split('T')
    p.datetime = `${f.date || d0}T${f.time || t0}`
  }
  if (f.venueName.trim() || f.venueAddress.trim()) p.venue = { name: f.venueName, address: f.venueAddress }
  const prog = f.program.filter(r => (r.title || '').trim()).map(r => ({ time: r.time || '', title: r.title }))
  if (prog.length) p.program = prog
  const extra = {}
  for (const x of spec.extra) {
    if (x.type === 'timeline') {
      const tl = f.timeline.filter(r => r.year && (r.title || '').trim())
      if (tl.length) extra.timeline = tl.map(r => ({ year: +r.year, title: r.title }))
    } else {
      const v = f.extra[x.k]
      if (v !== undefined && String(v).trim()) extra[x.k] = x.type === 'number' ? Number(v) : v
    }
  }
  if (Object.keys(extra).length) p.extra = extra
  if (f.cover) p.cover = f.cover
  return p
}

/* field → text to look for inside the preview, so the phone scrolls to what you're editing */
function needleFor(field, inv) {
  if (!inv) return null
  switch (field) {
    case 'names': case 'tpl': return { top: true }
    case 'hosts': return inv.hosts
    case 'greeting': return inv.greeting
    case 'message': return inv.message.split(' ').slice(0, 4).join(' ')
    case 'date': case 'time': return formatDate(inv.datetime).month
    case 'venue': return inv.venue.name
    case 'program': return inv.program?.[0]?.title
    case 'timeline': return inv.extra?.timeline?.[0]?.title
    default: return inv.extra?.[field] != null ? String(inv.extra[field]) : null
  }
}

function scrollFrameTo(frame, needle) {
  try {
    const w = frame?.contentWindow, d = w?.document
    if (!w || !needle) return
    if (needle.top) { w.scrollTo({ top: 0, behavior: 'smooth' }); return }
    const q = String(needle).toLowerCase().trim()
    if (q.length < 2) return
    const it = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT)
    let node, best = null
    while ((node = it.nextNode())) {
      if (!node.textContent.toLowerCase().includes(q)) continue
      const el = node.parentElement
      const r = el.getBoundingClientRect()
      if (r.height > 0 && r.width > 0 && getComputedStyle(el).visibility !== 'hidden') { best = el; break }
    }
    if (!best) return
    const r = best.getBoundingClientRect()
    w.scrollTo({ top: Math.max(0, r.top + w.scrollY - w.innerHeight * .35), behavior: 'smooth' })
  } catch { /* frame not ready */ }
}

/* ------------------------------------------------------------------ */
function Field({ label, children, hint, err, wide }) {
  return (
    <label className={`kb-field ${wide ? 'wide' : ''} ${err ? 'bad' : ''}`}>
      <span>{label}</span>
      {children}
      {err ? <em>{err}</em> : hint ? <small>{hint}</small> : null}
    </label>
  )
}

function Rows({ rows, setRows, cols, max = 6, addLabel }) {
  const upd = (i, k, v) => setRows(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)))
  return (
    <div className="kb-rows">
      {rows.map((r, i) => (
        <div className="kb-row" key={i}>
          {cols.map(c => (
            <input key={c.k} className={c.k} type={c.type || 'text'} inputMode={c.inputMode} value={r[c.k] || ''} placeholder={c.ph?.(i)}
              onChange={e => upd(i, c.k, e.target.value)} onFocus={c.onFocus} aria-label={c.label} />
          ))}
          <button type="button" onClick={() => setRows(rows.filter((_, j) => j !== i))} aria-label="O'chirish">×</button>
        </div>
      ))}
      {rows.length < max && <button type="button" className="kb-add" onClick={() => setRows([...rows, {}])}>+ {addLabel}</button>}
    </div>
  )
}

/* ------------------------------------------------------------------ */
export default function Builder({ tpl, setTpl, music, setMusic, tariff, setTariff }) {
  const [f, setF] = useState(loadDraft)
  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState({})
  const [done, setDone] = useState(null)
  const [big, setBig] = useState(false)          // mobile: full-screen preview
  const [syncing, setSyncing] = useState(false)
  const [inView, setInView] = useState(false)
  const [typing, setTyping] = useState(false)
  const sec = useRef(null)
  const frame = useRef(null)
  const focus = useRef('tpl')
  const ready = useRef(false)

  const spec = FIELDS[tpl]
  const t = TEMPLATES[tpl]
  const demo = findInvitation(t.demo)
  const patch = useMemo(() => buildPatch(f, tpl, music), [f, tpl, music])
  const preview = useMemo(() => {
    // what the preview currently shows (demo + patch), used to find text for auto-scroll
    const p = patch
    return { ...demo, ...p, venue: { ...demo.venue, ...(p.venue || {}) }, extra: { ...demo.extra, ...(p.extra || {}) }, program: p.program || demo.program }
  }, [patch, demo])

  const set = (k, v) => setF(s => ({ ...s, [k]: v }))
  const setName = (i, v) => setF(s => { const n = [...s.names]; n[i] = v; return { ...s, names: n } })
  const setExtra = (k, v) => setF(s => ({ ...s, extra: { ...s.extra, [k]: v } }))
  const onFocus = (field) => () => { focus.current = field; scrollFrameTo(frame.current, needleFor(field, preview)) }

  // save the draft (without the photo) so a reload doesn't lose it
  useEffect(() => {
    const { cover, ...rest } = f
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(rest)) } catch { /* private mode */ }
  }, [f])

  // send the patch to the phone (debounced), it rebuilds the template with the new data
  useEffect(() => {
    if (!ready.current) return
    setSyncing(true)
    const id = setTimeout(() => {
      frame.current?.contentWindow?.postMessage({ type: 'kelinglar:patch', patch }, location.origin)
    }, 450)
    return () => clearTimeout(id)
  }, [patch])

  // messages from the phone
  useEffect(() => {
    const on = (e) => {
      if (e.origin !== location.origin || e.source !== frame.current?.contentWindow) return
      if (e.data?.type === 'kelinglar:ready') {
        ready.current = true
        frame.current.contentWindow.postMessage({ type: 'kelinglar:patch', patch: patchRef.current }, location.origin)
      }
      if (e.data?.type === 'kelinglar:rendered') {
        setSyncing(false)
        setTimeout(() => scrollFrameTo(frame.current, needleFor(focus.current, previewRef.current)), 650)
      }
    }
    addEventListener('message', on)
    return () => removeEventListener('message', on)
  }, [])
  const patchRef = useRef(patch); patchRef.current = patch
  const previewRef = useRef(preview); previewRef.current = preview

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: '-30% 0px -30% 0px' })
    io.observe(sec.current)
    return () => io.disconnect()
  }, [])
  useEffect(() => { document.documentElement.style.overflow = big ? 'hidden' : ''; return () => { document.documentElement.style.overflow = '' } }, [big])

  // switching template reloads the phone
  useEffect(() => { ready.current = false; setSyncing(true) }, [tpl])

  // photo: local preview only (sent to the admin separately)
  const onPhoto = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (f.cover) URL.revokeObjectURL(f.cover)
    setF(s => ({ ...s, cover: URL.createObjectURL(file), coverName: file.name }))
    focus.current = 'names'
  }

  const validate = () => {
    const e = {}
    if (!f.names[0].trim()) e.names = 'Ismni yozing'
    if (!f.date) e.date = 'Sanani tanlang'
    if (!f.venueName.trim()) e.venue = 'Joy nomini yozing'
    if (!f.customer.trim()) e.customer = 'Ismingizni yozing'
    if (f.phone.replace(/\D/g, '').length < 9) e.phone = "Telefon raqamini to'liq yozing"
    setErrors(e)
    const order = { names: 1, date: 2, venue: 2, customer: 6, phone: 6 }
    const first = Object.keys(e).sort((a, b) => order[a] - order[b])[0]
    if (first) setStep(order[first])
    return !first
  }

  const submit = async () => {
    if (!validate()) return
    const tp = PRICES.find(p => p.id === tariff)
    const c = (cond, text) => (cond ? text : null)
    const lines = [
      'Yangi buyurtma — Kelinglar',
      `Shablon: ${t.name} (${t.ceremony})`,
      `Tarif: ${tp.name} (${priceLabel(tp.price)})`,
      '',
      '— Taklifnoma —',
      `${spec.names.join(' / ')}: ${f.names.slice(0, spec.names.length).filter(Boolean).join(' & ')}`,
      c(spec.hosts && f.hosts, `${spec.hosts}: ${f.hosts}`),
      `Sana: ${f.date}${f.time ? `, soat ${f.time}` : ''}`,
      `Joy: ${f.venueName}${f.venueAddress ? `, ${f.venueAddress}` : ''}`,
      c(f.greeting, `Murojaat: ${f.greeting}`),
      c(f.message, `Matn: ${f.message}`),
      ...spec.extra.filter(x => x.type !== 'timeline' && f.extra[x.k]).map(x => `${x.label}: ${f.extra[x.k]}`),
      c(f.timeline.some(r => r.title), `Umr yo'li: ${f.timeline.filter(r => r.title).map(r => `${r.year} — ${r.title}`).join('; ')}`),
      c(f.program.some(r => r.title), `Dastur: ${f.program.filter(r => r.title).map(r => `${r.time || ''} ${r.title}`.trim()).join('; ')}`),
      c(tp.price > 0, `Kuy: ${MUSIC[music]?.title}`),
      c(f.cover, `Surat: tanlangan (${f.coverName}) — alohida yuboraman`),
      '',
      '— Buyurtmachi —',
      `Ism: ${f.customer}`, `Telefon: ${f.phone}`,
      c(f.note, `Izoh: ${f.note}`),
    ].filter(x => x !== null).join('\n')
    let copied = false
    try { await navigator.clipboard.writeText(lines); copied = true } catch { /* blocked */ }
    setDone({ text: lines, copied })
    window.open(`https://t.me/${SITE.adminTelegram}`, '_blank', 'noopener')
  }

  const go = (i) => setStep(Math.max(0, Math.min(STEPS.length - 1, i)))
  const tp = PRICES.find(p => p.id === tariff)
  const filled = [
    true,
    !!f.names[0].trim(),
    !!(f.date && f.venueName.trim()),
    !!f.message.trim() || !!f.greeting.trim(),
    spec.extra.some(x => (x.type === 'timeline' ? f.timeline.length : f.extra[x.k])) || f.program.length > 0,
    !!f.cover || music !== demo.music,
    !!(f.customer && f.phone),
  ]

  /* ---------------- step bodies ---------------- */
  const body = {
    tpl: (
      <div className="kb-tpls" role="radiogroup" aria-label="Shablon">
        {TPL.map(([k, x]) => {
          const d = findInvitation(x.demo)
          return (
            <button type="button" key={k} role="radio" aria-checked={tpl === k} className={tpl === k ? 'on' : ''}
              onClick={() => { setTpl(k); setMusic(d.music); focus.current = 'tpl' }} style={{ '--c': x.accent, '--b': x.bg, '--i': x.ink }}>
              <span className="kb-tpl-sw" />
              <b>{x.name}</b>
              <small>{x.ceremony}</small>
            </button>
          )
        })}
      </div>
    ),
    who: (
      <div className="kb-grid">
        {spec.names.map((label, i) => (
          <Field key={label} label={label} err={i === 0 && errors.names}>
            <input value={f.names[i] || ''} maxLength={40} placeholder={demo.names[i]} onFocus={onFocus('names')}
              onChange={e => { setName(i, e.target.value); setErrors(x => ({ ...x, names: '' })) }} autoComplete="off" />
          </Field>
        ))}
        {spec.hosts && (
          <Field label={spec.hosts} wide>
            <input value={f.hosts} maxLength={120} placeholder={demo.hosts} onFocus={onFocus('hosts')} onChange={e => set('hosts', e.target.value)} />
          </Field>
        )}
      </div>
    ),
    when: (
      <div className="kb-grid">
        <Field label="Sana" err={errors.date}>
          <input type="date" value={f.date} onFocus={onFocus('date')} onChange={e => { set('date', e.target.value); setErrors(x => ({ ...x, date: '' })) }} />
        </Field>
        <Field label={spec.timeLabel || 'Boshlanish vaqti'}>
          <input type="time" value={f.time} onFocus={onFocus('time')} onChange={e => set('time', e.target.value)} />
        </Field>
        <Field label="Joy nomi" wide err={errors.venue}>
          <input value={f.venueName} maxLength={120} placeholder={demo.venue.name} onFocus={onFocus('venue')}
            onChange={e => { set('venueName', e.target.value); setErrors(x => ({ ...x, venue: '' })) }} />
        </Field>
        <Field label="Manzil" wide hint="Xarita nuqtasini admin manzil bo'yicha qo'yib beradi.">
          <input value={f.venueAddress} maxLength={120} placeholder={demo.venue.address} onFocus={onFocus('venue')} onChange={e => set('venueAddress', e.target.value)} />
        </Field>
        {spec.tip && <p className="kb-tip wide">{spec.tip}</p>}
      </div>
    ),
    text: (
      <div className="kb-grid">
        <Field label="Murojaat" wide>
          <input value={f.greeting} maxLength={60} placeholder={demo.greeting} onFocus={onFocus('greeting')} onChange={e => set('greeting', e.target.value)} />
        </Field>
        <Field label="Taklif matni" wide hint={<>{f.message.length}/600 · <button type="button" onClick={() => set('message', demo.message)}>Namunadagi matnni olish</button></>}>
          <textarea rows={5} value={f.message} maxLength={600} placeholder={demo.message} onFocus={onFocus('message')} onChange={e => set('message', e.target.value)} />
        </Field>
      </div>
    ),
    more: (
      <div className="kb-grid">
        {spec.extra.filter(x => x.type !== 'timeline').map(x => (
          <Field key={x.k} label={x.label}>
            <input type={x.type || 'text'} inputMode={x.type === 'number' ? 'numeric' : undefined} value={f.extra[x.k] || ''}
              placeholder={x.ph || (demo.extra?.[x.k] != null ? String(demo.extra[x.k]) : '')} onFocus={onFocus(x.k)} onChange={e => setExtra(x.k, e.target.value)} />
          </Field>
        ))}
        {spec.extra.some(x => x.type === 'timeline') && (
          <div className="kb-field wide">
            <span>Umr yo'li — yil va voqea</span>
            <Rows rows={f.timeline} setRows={(r) => set('timeline', r)} max={8} addLabel="Yil qo'shish"
              cols={[
                { k: 'year', label: 'Yil', type: 'number', inputMode: 'numeric', ph: (i) => String(demo.extra.timeline?.[i]?.year || ''), onFocus: onFocus('timeline') },
                { k: 'title', label: 'Voqea', ph: (i) => demo.extra.timeline?.[i]?.title || 'Voqea', onFocus: onFocus('timeline') },
              ]} />
          </div>
        )}
        <div className="kb-field wide">
          <span>Tadbir dasturi (ixtiyoriy)</span>
          <Rows rows={f.program} setRows={(r) => set('program', r)} max={8} addLabel="Dasturga qo'shish"
            cols={[
              { k: 'time', label: 'Vaqt', type: 'time', onFocus: onFocus('program') },
              { k: 'title', label: 'Nima bo\'ladi', ph: (i) => demo.program?.[i]?.title || 'Masalan, ziyofat', onFocus: onFocus('program') },
            ]} />
          {!f.program.length && <small>Bo'sh qolsa, namunadagi dastur ko'rinadi.</small>}
        </div>
      </div>
    ),
    media: (
      <div className="kb-grid">
        <div className="kb-field wide">
          <span>Kuy</span>
          {tp.price
            ? <div className="kb-music">
                <select value={music} onChange={e => setMusic(e.target.value)} aria-label="Kuy">
                  {Object.entries(MUSIC).map(([k, m]) => <option key={k} value={k}>{m.title} — {m.mood}</option>)}
                </select>
                <a href="#kuylar">Hammasini tinglash</a>
              </div>
            : <p className="kb-muted">Bepul tarifda musiqa yo'q. <button type="button" onClick={() => setTariff('standart')}>Standartga o'tish</button></p>}
        </div>
        <div className="kb-field wide">
          <span>Asosiy surat (ixtiyoriy)</span>
          <label className="kb-upload">
            <input type="file" accept="image/*" onChange={onPhoto} />
            {f.cover ? <img src={f.cover} alt="" /> : <i aria-hidden="true">+</i>}
            <span>{f.cover ? <><b>{f.coverName}</b>Telefonda ko'rinyapti. Buyurtmadan keyin suratni Telegram'da yuborasiz.</> : <><b>Surat tanlang</b>Telefondagi shablonda darhol ko'rasiz. Premium tarifda o'z suratlaringiz qo'yiladi.</>}</span>
          </label>
          {f.cover && <button type="button" className="kb-link" onClick={() => { URL.revokeObjectURL(f.cover); set('cover', null) }}>Namunadagi suratga qaytish</button>}
        </div>
      </div>
    ),
    order: done ? (
      <div className="kb-done" role="status">
        <h3>Deyarli tayyor</h3>
        <p>{done.copied ? "Buyurtma matni nusxalandi. Telegram'da ochilgan chatga joylashtiring va yuboring." : "Quyidagi matnni nusxalab, Telegram'da adminga yuboring."}</p>
        <pre>{done.text}</pre>
        <div className="kb-actions">
          <a className="kl-cta" href={`https://t.me/${SITE.adminTelegram}`} target="_blank" rel="noopener">Telegram'ni ochish</a>
          <button type="button" className="kl-cta ghost" onClick={() => setDone(null)}>Tahrirlash</button>
        </div>
      </div>
    ) : (
      <div className="kb-grid">
        <div className="kb-field wide">
          <span>Tarif</span>
          <div className="kb-tariffs" role="radiogroup" aria-label="Tarif">
            {PRICES.map(p => (
              <button type="button" key={p.id} role="radio" aria-checked={tariff === p.id} className={tariff === p.id ? 'on' : ''} onClick={() => setTariff(p.id)}>
                <b>{p.name}</b><span>{p.price ? priceLabel(p.price) : "0 so'm"}</span>
              </button>
            ))}
          </div>
        </div>
        <Field label="Ismingiz" err={errors.customer}>
          <input value={f.customer} autoComplete="name" onChange={e => { set('customer', e.target.value); setErrors(x => ({ ...x, customer: '' })) }} />
        </Field>
        <Field label="Telefon" err={errors.phone}>
          <input type="tel" inputMode="tel" autoComplete="tel" placeholder="+998" value={f.phone} onChange={e => { set('phone', e.target.value); setErrors(x => ({ ...x, phone: '' })) }} />
        </Field>
        <Field label="Izoh (ixtiyoriy)" wide>
          <textarea rows={2} value={f.note} onChange={e => set('note', e.target.value)} placeholder="Qo'shimcha istaklaringiz" />
        </Field>
        <div className="kb-summary wide">
          <span>{t.name} · {tp.name}</span>
          <b>{priceLabel(tp.price)}</b>
        </div>
      </div>
    ),
  }

  return (
    <section ref={sec} className={`kb ${inView ? 'inview' : ''} ${typing ? 'typing' : ''}`} id="yaratish" style={{ '--ta': t.accent, '--tb': t.bg }}>
      <div className="kb-head">
        <p className="kl-kicker">Taklifnoma yaratish</p>
        <h2 className="kl-h2">Yozib boring — <em>taklifnoma ko'z oldingizda</em> tayyorlanadi.</h2>
        <p className="kb-lead">Har bir shablon o'ziga kerakli ma'lumotlarni so'raydi. Yozganingiz o'sha zahoti telefondagi haqiqiy taklifnomada paydo bo'ladi. Tayyor bo'lgach, buyurtmani bir bosishda Telegram'ga yuborasiz.</p>
      </div>

      <div className="kb-body">
        <div className="kb-form"
          onFocus={(e) => { if (e.target.matches('input:not([type=file]), textarea, select')) setTyping(true) }}
          onBlur={() => setTyping(false)}>
          <ol className="kb-progress" aria-label="Qadamlar">
            {STEPS.map((s, i) => (
              <li key={s.id}><button type="button" className={`${i === step ? 'on' : ''} ${filled[i] ? 'ok' : ''}`} onClick={() => go(i)} aria-current={i === step ? 'step' : undefined}>
                <i>{filled[i] && i !== step ? '✓' : i + 1}</i><span>{s.title}</span>
              </button></li>
            ))}
          </ol>

          {STEPS.map((s, i) => (
            <div key={s.id} className={`kb-step ${i === step ? 'open' : ''}`}>
              <button type="button" className="kb-step-head" onClick={() => go(i)} aria-expanded={i === step}>
                <i>{i + 1}</i>
                <b>{s.title}</b>
                <small>{s.id === 'tpl' ? `${t.name} · ${t.ceremony}` : s.id === 'media' ? (tp.price ? `♪ ${MUSIC[music]?.title}` : 'Musiqasiz') : s.id === 'order' ? `${tp.name} · ${priceLabel(tp.price)}` : filled[i] ? "To'ldirildi" : ''}</small>
              </button>
              <div className="kb-step-body"><div>
                {i === step && body[s.id]}
                {i === step && !done && (
                  <div className="kb-nav">
                    {i > 0 && <button type="button" className="kl-cta ghost" onClick={() => go(i - 1)}>Orqaga</button>}
                    {i < STEPS.length - 1
                      ? <button type="button" className="kl-cta" onClick={() => go(i + 1)}>Keyingisi — {STEPS[i + 1].title}</button>
                      : <button type="button" className="kl-cta big" onClick={submit}>Buyurtmani Telegram'da yuborish</button>}
                  </div>
                )}
              </div></div>
            </div>
          ))}
        </div>

        <div className={`kb-stage ${big ? 'big' : ''}`}>
          <div className="kb-stage-glow" aria-hidden="true" />
          <div className="kb-phone-wrap">
            <PreviewPhone key={tpl} src={`/i/${t.demo}?preview=1`} frameRef={frame} />
            <span className={`kb-sync ${syncing ? 'on' : ''}`} aria-live="polite">{syncing ? 'Yangilanmoqda…' : 'Jonli ko\'rinish'}</span>
          </div>
          <button type="button" className="kb-expand" onClick={() => setBig(b => !b)} aria-label={big ? 'Kichraytirish' : "Katta ko'rish"}>
            {big ? '×' : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>}
          </button>
          <a className="kb-open" href={`/i/${t.demo}`} target="_blank" rel="noopener">Namunani to'liq ochish ↗</a>
        </div>
      </div>
    </section>
  )
}

/** Jonli iframe telefon ramkasida; o'lchamga qarab masshtablanadi. */
function PreviewPhone({ src, frameRef }) {
  const wrap = useRef(null)
  const [s, setS] = useState(.7)
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setS(e.contentRect.width / 390))
    ro.observe(wrap.current.querySelector('.kl-screen'))
    return () => ro.disconnect()
  }, [])
  return (
    <div ref={wrap} className="kl-phone kb-phone">
      <span className="kl-btn-side a" /><span className="kl-btn-side b" /><span className="kl-btn-side c" />
      <div className="kl-screen" style={{ '--s': s }}>
        <iframe ref={frameRef} src={src} title="Jonli ko'rinish" />
        <span className="kl-island" />
        <span className="kl-glass" />
      </div>
    </div>
  )
}
