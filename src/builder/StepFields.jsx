// Qadam ichidagi maydonlar. Ikki "teri": 'kb' — landing, 'db' — dashboard. Mantiq — useInvitationBuilder.
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { PRICES, GUEST_LINK_PRICE, FREE_DAYS, SITE } from '../config.js'
import { TEMPLATES } from '../templates/index.js'
import { MUSIC, musicOf } from '../data/music.js'
import { CEREMONIES, CEREMONY_ORDER } from '../data/ceremonies.js'
import { parseMapLink, personalGreeting } from './engine.js'
import './builder-shared.css'

const fmt = n => n.toLocaleString('ru-RU').replace(/\s/g, ' ')
export const priceLabel = n => (n ? `${fmt(n)} so‘m` : 'Bepul')

const SK = {
  kb: { grid: 'kb-grid', field: 'kb-field', wide: 'wide', bad: 'bad', input: '', textarea: '', select: '' },
  db: { grid: 'db-fields-grid', field: 'db-field-group', wide: 'full', bad: 'has-error', input: 'db-input', textarea: 'db-textarea', select: 'db-select' },
}

const TARIFF_SCOPE = {
  bepul: ['Barcha ma’lumotlar, xarita va teskari sanoq', 'Shablonning o‘z musiqasi', `${FREE_DAYS} kun ochiq, "Namuna" belgisi bilan`, 'Ro‘yxatdan o‘tish shart emas'],
  premium: ['Belgisiz, tadbir tugaguncha ochiq', 'Kuy tanlash yoki o‘z qo‘shig‘ingizni yuklash', '"Kelaman" javoblari va tilaklar kabinetingizga keladi', `Har mehmonga ismli havola — ${fmt(GUEST_LINK_PRICE)} so‘mdan`],
}

function Shell({ skin, id, label, req, err, hint, wide, children }) {
  const k = SK[skin]
  if (skin === 'db') {
    return (
      <div className={`${k.field} ${wide ? k.wide : ''} ${err ? k.bad : ''}`}>
        <div className="db-label-row"><label className="db-label" htmlFor={id}>{label}{req && <span className="req"> *</span>}</label></div>
        {children}
        {err ? <span className="db-err-msg">{err}</span> : hint ? <small className="bf-hint">{hint}</small> : null}
      </div>
    )
  }
  return (
    <div className={`${k.field} ${wide ? k.wide : ''} ${err ? k.bad : ''}`}>
      <span className="bf-kb-label"><label htmlFor={id}>{label}{req && ' *'}</label></span>
      {children}
      {err ? <em>{err}</em> : hint ? <small>{hint}</small> : null}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 1. Tarif va shablon                                                 */
/* ------------------------------------------------------------------ */
function TemplatePicker({ b }) {
  const [cer, setCer] = useState(() => TEMPLATES[b.tpl]?.cer || 'toy')
  const list = useMemo(() => Object.entries(TEMPLATES).filter(([, x]) => x.cer === cer), [cer])
  useEffect(() => { setCer(TEMPLATES[b.tpl]?.cer || 'toy') }, [b.tpl])
  return (
    <div className="bf-picker">
      <div className="bf-tpl-head"><b>Marosim va shablon</b><small>Matn va suratlar shablonda tayyor — siz faqat ma’lumot kiritasiz</small></div>
      <div className="bf-cers" role="tablist" aria-label="Marosim">
        {CEREMONY_ORDER.filter(c => Object.values(TEMPLATES).some(x => x.cer === c)).map(c => {
          const n = Object.values(TEMPLATES).filter(x => x.cer === c).length
          return (
            <button type="button" key={c} role="tab" aria-selected={cer === c} className={cer === c ? 'on' : ''} onClick={() => setCer(c)}>
              {CEREMONIES[c].label}{n > 1 && <i>{n}</i>}
            </button>
          )
        })}
      </div>
      <div className="bf-tpls" role="radiogroup" aria-label="Shablon">
        {list.map(([k, x]) => (
          <div key={k} className={`bf-tpl ${b.tpl === k ? 'on' : ''}`} style={{ '--c': x.accent, '--b': x.bg, '--i': x.ink }}>
            <button type="button" role="radio" aria-checked={b.tpl === k} onClick={() => b.selectTemplate(k)}>
              <span className="bf-tpl-sw" aria-hidden="true"><em>{x.name}</em></span>
              <b>{x.name}</b>
              <small>{x.tags?.slice(0, 2).join(' · ')}</small>
            </button>
            <a href={`/i/${x.demo}`} target="_blank" rel="noopener" className="bf-tpl-open" aria-label={`${x.name} namunasini ochish`}>Ko‘rish ↗</a>
          </div>
        ))}
      </div>
    </div>
  )
}

function TariffPane({ skin, b }) {
  const cards = PRICES.map(p => {
    const on = b.tariff === p.id
    return skin === 'db' ? (
      <button type="button" key={p.id} role="radio" aria-checked={on} className={`db-tariff-card ${on ? 'selected' : ''}`} onClick={() => b.changeTariff(p.id)}>
        <span className="d-flex align-items-center justify-content-between mb-2"><span className="db-tariff-badge">{p.name}</span>{on && <span className="db-active-dot" />}</span>
        <span className="db-tariff-price">{priceLabel(p.price)}</span>
        <span className="db-tariff-desc">{p.tagline}</span>
      </button>
    ) : (
      <button type="button" key={p.id} role="radio" aria-checked={on} className={`kb-tariff-card ${on ? 'on' : ''}`} onClick={() => b.changeTariff(p.id)}>
        <div className="kb-tc-header"><div><b>{p.name}</b><small>{p.tagline}</small></div><span className="kb-tc-price">{priceLabel(p.price)}</span></div>
        <span className="kb-tc-badge">{on ? 'Tanlandi' : 'Tanlash'}</span>
      </button>
    )
  })
  return (
    <div className="bf-pane">
      <div className={`${skin === 'db' ? 'db-tariff-cards-row' : 'kb-tariff-cards'} bf-two`} role="radiogroup" aria-label="Tarif">{cards}</div>
      <ul className="bf-scope">{TARIFF_SCOPE[b.tariff].map(x => <li key={x}>{x}</li>)}</ul>
      <TemplatePicker b={b} />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 2. Ma'lumotlar (marosimga qarab 5–7 maydon, bitta ekran)            */
/* ------------------------------------------------------------------ */
function DataPane({ skin, b }) {
  const uid = useId()
  const { ceremony: c, values, setValue, setName, errors } = b
  const k = SK[skin]
  const ph = c.placeholders || {}
  const coords = parseMapLink(values.map)
  const field = f => {
    switch (f) {
      case 'names':
        return c.labels.names.map((l, i) => (
          <Shell key={`n${i}`} skin={skin} id={`${uid}-n${i}`} label={l} req err={errors[i ? 'names1' : 'names']} wide={c.labels.names.length === 1}>
            <input id={`${uid}-n${i}`} className={k.input} value={values.names?.[i] || ''} maxLength={40} placeholder={ph.names?.[i]} autoComplete="off" onChange={e => setName(i, e.target.value)} />
          </Shell>
        ))
      case 'age':
        return (
          <Shell key={f} skin={skin} id={`${uid}-a`} label={c.labels.age} req err={errors.age}>
            <input id={`${uid}-a`} className={k.input} type="number" inputMode="numeric" min={1} max={120} value={values.age || ''} placeholder={ph.age} onChange={e => setValue('age', e.target.value)} />
          </Shell>
        )
      case 'hosts':
        return (
          <Shell key={f} skin={skin} id={`${uid}-h`} label={c.labels.hosts} wide hint="Bo‘sh qoldirsangiz, namunadagi yozuv turadi">
            <input id={`${uid}-h`} className={k.input} value={values.hosts || ''} maxLength={90} placeholder={ph.hosts} onChange={e => setValue('hosts', e.target.value)} />
          </Shell>
        )
      case 'date':
        return (
          <Shell key={f} skin={skin} id={`${uid}-d`} label="Sana" req err={errors.date}>
            <input id={`${uid}-d`} className={k.input} type="date" value={values.date || ''} onChange={e => setValue('date', e.target.value)} />
          </Shell>
        )
      case 'time':
        return (
          <Shell key={f} skin={skin} id={`${uid}-t`} label={c.labels.time || 'Vaqt'} req err={errors.time}>
            <input id={`${uid}-t`} className={k.input} type="time" value={values.time || ''} onChange={e => setValue('time', e.target.value)} />
          </Shell>
        )
      case 'venue':
        return (
          <Shell key={f} skin={skin} id={`${uid}-v`} label={c.labels.venue || 'Joy nomi'} req err={errors.venue} wide>
            <input id={`${uid}-v`} className={k.input} value={values.venue || ''} maxLength={90} placeholder={ph.venue} onChange={e => setValue('venue', e.target.value)} />
          </Shell>
        )
      case 'address':
        return [
          <Shell key="addr" skin={skin} id={`${uid}-ad`} label="Manzil (ixtiyoriy)" wide>
            <input id={`${uid}-ad`} className={k.input} value={values.address || ''} maxLength={120} placeholder={ph.address} onChange={e => setValue('address', e.target.value)} />
          </Shell>,
          <Shell key="map" skin={skin} id={`${uid}-m`} label="Xarita havolasi (ixtiyoriy)" wide
            hint={values.map ? (coords ? `✓ Nuqta aniqlandi: ${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}` : 'Havola saqlanadi — "Xaritada ochish" tugmasi shuni ochadi') : 'Google yoki Yandex xaritadan joyni ulashing va havolani qo‘ying'}>
            <input id={`${uid}-m`} className={k.input} type="url" inputMode="url" maxLength={500} value={values.map || ''} placeholder="https://maps.google.com/…" onChange={e => setValue('map', e.target.value)} />
          </Shell>,
        ]
      default: return null
    }
  }
  return (
    <div className="bf-pane">
      {c.tip && <p className="bf-tip">{c.tip}</p>}
      <div className={`${k.grid} bf-grid`}>{c.fields.map(field)}</div>
      <a className="bf-preview-link" href={b.previewHref} target="_blank" rel="noopener">Taklifnomani o‘z ma’lumotlarim bilan ko‘rish ↗</a>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 3. Premium: musiqa va shaxsiy havolalar                             */
/* ------------------------------------------------------------------ */
function MusicPicker({ skin, b }) {
  const uid = useId()
  const { musicKey, pickMusic, customMusic, uploadMusic, dropCustomMusic } = b
  const [playing, setPlaying] = useState(false)
  const audio = useRef(null)
  const src = customMusic?.url || musicOf(musicKey).src
  useEffect(() => () => audio.current?.pause(), [])
  useEffect(() => { audio.current?.pause(); setPlaying(false) }, [src])
  const toggle = () => {
    if (!src) return
    if (!audio.current || audio.current.dataset.src !== src) {
      audio.current?.pause()
      audio.current = new Audio(src); audio.current.dataset.src = src
      audio.current.onended = () => setPlaying(false)
    }
    if (audio.current.paused) audio.current.play().then(() => setPlaying(true), () => {})
    else { audio.current.pause(); setPlaying(false) }
  }
  return (
    <div className="bf-music">
      <div className="bf-music-head"><b>Fon musiqasi</b><small>Ro‘yxatdan tanlang yoki o‘z qo‘shig‘ingizni yuklang</small></div>
      <div className="bf-music-row">
        <select className={SK[skin].select} value={customMusic ? '__custom' : musicKey} aria-label="Kuy"
          onChange={e => { if (e.target.value !== '__custom') pickMusic(e.target.value) }}>
          {customMusic && <option value="__custom">Yuklangan: {customMusic.name}</option>}
          {Object.entries(MUSIC).map(([k, m]) => <option key={k} value={k}>{m.title} — {m.mood}</option>)}
        </select>
        <button type="button" className="bf-btn" onClick={toggle} aria-pressed={playing}>{playing ? '❚❚ To‘xtatish' : '▶ Tinglash'}</button>
      </div>
      <div className="bf-music-up">
        <label htmlFor={uid} className="bf-btn ghost">{customMusic ? 'Boshqa qo‘shiq yuklash' : '+ O‘z qo‘shig‘imni yuklash (MP3)'}</label>
        <input id={uid} type="file" accept="audio/*" hidden onChange={e => { uploadMusic(e.target.files?.[0]); e.target.value = '' }} />
        {customMusic && <button type="button" className="bf-btn ghost" onClick={dropCustomMusic}>Ro‘yxatdagi kuyga qaytish</button>}
      </div>
    </div>
  )
}

function GuestsBox({ skin, b }) {
  const uid = useId()
  const { guests, setGuests, guestGreeting, setGuestGreeting } = b
  const [text, setText] = useState(() => guests.join('\n'))
  const k = SK[skin]
  const onText = v => { setText(v); setGuests(v.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 500)) }
  const pattern = guestGreeting || 'Hurmatli {ism}'
  return (
    <div className="bf-guests">
      <div className="bf-music-head"><b>Shaxsiy havolalar</b><small>Har mehmonga ismi yozilgan alohida taklifnoma — {fmt(GUEST_LINK_PRICE)} so‘mdan (ixtiyoriy)</small></div>
      <div className={`${k.grid} bf-grid`}>
        <Shell skin={skin} id={`${uid}-g`} label="Murojaat shakli" wide hint="{ism} o‘rniga mehmonning ismi qo‘yiladi">
          <input id={`${uid}-g`} className={k.input} value={guestGreeting} placeholder="Hurmatli {ism}" maxLength={60} onChange={e => setGuestGreeting(e.target.value)} />
        </Shell>
        <Shell skin={skin} id={`${uid}-l`} label={`Mehmonlar (${guests.length})`} wide hint="Har qatorga bitta mehmon. Bo‘sh qoldirsangiz — umumiy havola, qo‘shimcha to‘lovsiz">
          <textarea id={`${uid}-l`} className={k.textarea} rows={5} value={text} placeholder={'Aziz aka va Nilufar opa\nSardor\nKarimovlar oilasi'} onChange={e => onText(e.target.value)} />
        </Shell>
      </div>
      {guests.length > 0 && (
        <p className="bf-guest-ex">
          Masalan: <b>{personalGreeting(pattern, guests[0])}</b> · {SITE.domain}/i/…?m=001
          <span className="bf-guest-sum">{guests.length} × {fmt(GUEST_LINK_PRICE)} = <b>{fmt(guests.length * GUEST_LINK_PRICE)} so‘m</b></span>
        </p>
      )}
    </div>
  )
}

function PremiumPane({ skin, b }) {
  return <div className="bf-pane"><MusicPicker skin={skin} b={b} /><GuestsBox skin={skin} b={b} /></div>
}

/* ------------------------------------------------------------------ */
/* 4. Buyurtma / Tayyor                                                */
/* ------------------------------------------------------------------ */
function OrderPane({ skin, b }) {
  const uid = useId()
  const { mode, tpl, tariff, ceremony: c, demo, values, setValue, errors, customMusic, musicKey, rules, receipt, setReceiptFile, guests, total } = b
  const k = SK[skin]
  const names = (values.names || []).filter(Boolean)
  const tp = PRICES.find(p => p.id === tariff)
  const rows = [
    ['Shablon', `${TEMPLATES[tpl].name} · ${c.label}`],
    ['Tarif', `${tp.name} — ${priceLabel(tp.price)}`],
    ['Kim uchun', (names.length ? names : demo.names).join(' & ')],
    ['Sana', values.date ? `${values.date} · ${values.time || '—'}` : '—'],
    ['Joy', values.venue || '—'],
    ['Musiqa', rules.music === 'default' ? 'Shablonniki' : customMusic ? `O‘z qo‘shig‘i: ${customMusic.name}` : (MUSIC[musicKey]?.title || '—')],
    ...(rules.guests ? [['Shaxsiy havolalar', guests.length ? `${guests.length} ta — ${priceLabel(guests.length * GUEST_LINK_PRICE)}` : 'Yo‘q (umumiy havola)']] : []),
  ]
  return (
    <div className="bf-pane">
      <dl className="bf-summary">{rows.map(([a, v]) => <div key={a}><dt>{a}</dt><dd>{v}</dd></div>)}</dl>
      <div className="bf-total"><span>Jami</span><b>{priceLabel(total)}</b></div>

      {rules.login && (
        <div className={`${k.grid} bf-grid`}>
          <Shell skin={skin} id={`${uid}-n`} label="Ismingiz" req err={errors.customer}>
            <input id={`${uid}-n`} className={k.input} autoComplete="name" value={values.customer || ''} placeholder="Masalan, Jasur" onChange={e => setValue('customer', e.target.value)} />
          </Shell>
          <Shell skin={skin} id={`${uid}-p`} label="Telefon" req err={errors.phone}>
            <input id={`${uid}-p`} className={k.input} type="tel" inputMode="tel" autoComplete="tel" value={values.phone || ''} placeholder="+998 90 123 45 67" onChange={e => setValue('phone', e.target.value)} />
          </Shell>
          <Shell skin={skin} id={`${uid}-c`} label="Izoh (ixtiyoriy)" wide>
            <textarea id={`${uid}-c`} className={k.textarea} rows={2} value={values.note || ''} placeholder="Qo‘shimcha istaklaringiz" onChange={e => setValue('note', e.target.value)} />
          </Shell>
        </div>
      )}

      {tariff === 'bepul' ? (
        <p className="bf-tip">Bepul taklifnoma ro‘yxatdan o‘tmasdan darhol yaratiladi va {FREE_DAYS} kun ochiq turadi. "Kelaman" javoblari va tilaklar bepulda saqlanmaydi.</p>
      ) : mode === 'landing' ? (
        <p className="bf-tip">To‘lov va chek shaxsiy kabinetda. Kabinetga kirganingizdan so‘ng qayta to‘ldirish shart emas — to‘g‘ridan-to‘g‘ri to‘lov qadami ochiladi.</p>
      ) : (
        <div className="bf-pay">
          <div className="bf-pay-head"><b>To‘lov</b><span>{priceLabel(total)}</span></div>
          <p>Quyidagi kartaga o‘tkazing va chek (skrinshot) ni yuklang. Tasdiqlangach taklifnoma faollashadi.</p>
          <code className="bf-card-no">8600 1234 5678 9012</code>
          <div className={`bf-receipt ${errors.receipt ? 'bad' : ''}`}>
            <label htmlFor={`${uid}-r`} className="bf-btn">{receipt ? 'Chekni almashtirish' : 'To‘lov chekini yuklash'}</label>
            <input id={`${uid}-r`} type="file" accept="image/*,application/pdf" hidden onChange={e => { setReceiptFile(e.target.files?.[0]); e.target.value = '' }} />
            {receipt && (receipt.pdf ? <span className="bf-receipt-pdf">PDF: {receipt.name}</span> : <img src={receipt.url} alt="Chek" />)}
            {receipt && <button type="button" className="bf-btn ghost" onClick={() => setReceiptFile(null)}>O‘chirish</button>}
          </div>
          {errors.receipt && <span className="bf-err">{errors.receipt}</span>}
        </div>
      )}
      <a className="bf-preview-link" href={b.previewHref} target="_blank" rel="noopener">Yakuniy ko‘rinishni tekshirish ↗</a>
      {errors.submit && <p className="bf-err" role="alert">{errors.submit}</p>}
    </div>
  )
}

/** Bepul taklifnoma yaratilgach: havola. */
export function DonePane({ skin, b, extra }) {
  const [copied, setCopied] = useState(false)
  const url = `${location.origin}${b.result.url}`
  const copy = () => { navigator.clipboard?.writeText(url).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000) }) }
  const tg = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent('Sizni taklif qilamiz!')}`
  return (
    <div className={`bf-pane bf-done ${skin}`}>
      <span className="bf-done-ico" aria-hidden="true">✓</span>
      <h3>{b.result.status === 'active' ? 'Taklifnomangiz tayyor!' : 'Buyurtma qabul qilindi!'}</h3>
      <p>{b.result.status === 'active'
        ? `Havolani mehmonlarga yuboring. Bepul taklifnoma ${FREE_DAYS} kun ochiq turadi — belgisiz va uzoqroq kerak bo‘lsa, Premium’ga o‘tkazishingiz mumkin.`
        : 'Chekingiz tekshirilgach (odatda 1 soat ichida) taklifnoma faollashadi va Telegram orqali xabar beramiz.'}</p>
      {b.result.status === 'active' && (
        <>
          <div className="bf-link-box"><code>{url}</code><button type="button" className="bf-btn" onClick={copy}>{copied ? 'Nusxa olindi ✓' : 'Nusxa olish'}</button></div>
          <div className="bf-done-acts">
            <a className="bf-btn" href={b.result.url} target="_blank" rel="noopener">Ochib ko‘rish ↗</a>
            <a className="bf-btn ghost" href={tg} target="_blank" rel="noopener">Telegram’da ulashish</a>
          </div>
        </>
      )}
      {b.result.mock && <small className="bf-hint">Backend hali ulanmagan — so‘rov brauzerda saqlandi (VITE_API_URL berilganda serverga ketadi).</small>}
      {extra}
    </div>
  )
}

export function StepPane({ skin = 'kb', b }) {
  switch (b.step.path) {
    case 'tarif': return <TariffPane skin={skin} b={b} />
    case 'malumot': return <DataPane skin={skin} b={b} />
    case 'premium': return <PremiumPane skin={skin} b={b} />
    default: return <OrderPane skin={skin} b={b} />
  }
}

export function submitLabel(b) {
  if (b.submitting) return 'Yuborilmoqda…'
  if (b.tariff === 'bepul') return 'Bepul yaratish ✓'
  if (b.mode === 'landing') return `To‘lovga o‘tish (${priceLabel(b.total)}) ↗`
  return `Chekni yuborish (${priceLabel(b.total)}) ✓`
}
