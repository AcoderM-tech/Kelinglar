// Konstruktor "dvigateli" (React'siz): qadamlar, tarif qoidalari, tekshiruv, buyurtma.
// Landing ham, dashboard ham shuni ishlatadi — dizayn har xil, ishlash bir xil.
//
// Qadamlar:  1) tarif (+ shablon)  2) ma'lumotlar (marosimga qarab 5–7 maydon)
//            3) premium: musiqa va shaxsiy havolalar  4) buyurtma
import { TEMPLATES } from '../templates/index.js'
import { demoOf } from '../data/invitations.js'
import { MUSIC } from '../data/music.js'
import { CEREMONIES } from '../data/ceremonies.js'
import { PRICES, totalPrice } from '../config.js'

export const TARIFF_RULES = {
  bepul: { music: 'default', guests: false, receipt: false, rsvp: false, watermark: true, login: false },
  premium: { music: 'upload', guests: true, receipt: true, rsvp: true, watermark: false, login: true },
}
export const rulesOf = tariff => TARIFF_RULES[tariff] || TARIFF_RULES.premium
export const validTariff = k => (PRICES.some(p => p.id === k) ? k : 'premium')
export const validTpl = k => (TEMPLATES[k] ? k : 'muhr')

export const cerOf = tpl => TEMPLATES[tpl]?.cer || 'toy'
export const ceremonyOf = tpl => CEREMONIES[cerOf(tpl)]
export const demoFor = tpl => demoOf(validTpl(tpl))
export const defaultMusic = tpl => demoFor(tpl)?.music || 'wedding-canon'
export const isCatalogMusic = key => !!MUSIC[key]

export function resolveSteps(tariff) {
  const s = [
    { path: 'tarif', title: 'Tarif va shablon', desc: 'Tarifni va bayramingizga mos shablonni tanlang' },
    { path: 'malumot', title: 'Ma’lumotlar', desc: 'Faqat bir necha ma’lumot — qolgan hammasi shablonda tayyor' },
  ]
  if (rulesOf(tariff).guests) s.push({ path: 'premium', title: 'Musiqa va mehmonlar', desc: 'Kuy tanlang va mehmonlarga shaxsiy havola tayyorlang' })
  s.push({ path: 'buyurtma', title: tariff === 'bepul' ? 'Tayyor' : 'Buyurtma', desc: tariff === 'bepul' ? 'Tekshiring va havolani oling' : 'Ism, telefon va to‘lov' })
  return s.map((x, i) => ({ ...x, n: i + 1 }))
}

/** Xarita havolasidan koordinata (Google / Yandex / "41.31, 69.27"). */
export function parseMapLink(raw) {
  if (!raw || typeof raw !== 'string') return null
  let s = raw.trim()
  try { s = decodeURIComponent(s) } catch { /* as is */ }
  const ok = (lat, lng) => (Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null)
  let m
  if (/yandex\./i.test(s) && (m = s.match(/[?&](?:pt|ll)=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/))) return ok(+m[2], +m[1])
  if ((m = s.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/))) return ok(+m[1], +m[2])
  if ((m = s.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/))) return ok(+m[1], +m[2])
  if ((m = s.match(/[?&](?:q|query|ll|destination|center)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/))) return ok(+m[1], +m[2])
  if ((m = s.match(/^\s*(-?\d{1,2}\.\d{3,})\s*,\s*(-?\d{1,3}\.\d{3,})\s*$/))) return ok(+m[1], +m[2])
  return null
}

const t = v => (typeof v === 'string' ? v.trim() : v)

/** Konstruktor qiymatlaridan taklifnoma ma'lumoti (materialize uchun). */
export function toInvitationData(tpl, values, { tariff, musicKey, customMusic } = {}) {
  const c = ceremonyOf(tpl)
  const demo = demoFor(tpl)
  const count = (c.labels.names || ['Ism']).length
  const coords = parseMapLink(values.map)
  const venueChanged = t(values.venue) || t(values.address)
  const r = rulesOf(tariff)
  return {
    names: Array.from({ length: count }, (_, i) => t(values.names?.[i]) || ''),
    hosts: c.fields.includes('hosts') ? t(values.hosts) || '' : '',
    age: c.fields.includes('age') ? t(values.age) || '' : '',
    datetime: values.date ? `${values.date}T${values.time || demo.datetime.slice(11, 16)}` : '',
    venue: venueChanged || coords ? {
      name: t(values.venue) || '',
      address: t(values.address) || '',
      mapUrl: t(values.map) || '',
      ...(coords || { lat: null, lng: null }),
    } : undefined,
    music: r.music === 'default' ? demo.music : customMusic ? 'custom' : (isCatalogMusic(musicKey) ? musicKey : demo.music),
    features: { rsvp: r.rsvp, wishes: r.rsvp },
    watermark: r.watermark,
  }
}

/** Ko'rib chiqish havolasi: shablon namunasi + foydalanuvchi ma'lumoti (?d=). */
export function previewUrl(tpl, values, opts) {
  const d = toInvitationData(tpl, values, opts)
  if (d.music === 'custom') delete d.music
  const json = JSON.stringify(d)
  const b64 = btoa(unescape(encodeURIComponent(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  return `/i/${TEMPLATES[validTpl(tpl)].demo}?d=${b64}`
}

export function validate({ tpl, values, tariff, mode, receipt }) {
  const c = ceremonyOf(tpl)
  const e = {}
  if (!t(values.names?.[0])) e.names = 'Ismni yozing'
  if ((c.labels.names || []).length > 1 && !t(values.names?.[1])) e.names1 = 'Ismni yozing'
  if (c.fields.includes('age') && !t(values.age)) e.age = 'Yoshni yozing'
  if (!values.date) e.date = 'Sanani tanlang'
  if (!values.time) e.time = 'Vaqtni tanlang'
  if (!t(values.venue)) e.venue = 'Joy nomini yozing'
  const r = rulesOf(tariff)
  if (r.login) {
    if (!t(values.customer)) e.customer = 'Ismingizni yozing'
    if ((values.phone || '').replace(/\D/g, '').length < 9) e.phone = 'Telefon raqamini to‘liq yozing'
  }
  if (mode === 'dashboard' && r.receipt && !receipt) e.receipt = 'To‘lov chekini yuklang'
  const dataKeys = ['names', 'names1', 'age', 'date', 'time', 'venue']
  const path = Object.keys(e).some(k => dataKeys.includes(k)) ? 'malumot' : Object.keys(e).length ? 'buyurtma' : null
  return { errors: e, path }
}

export function buildOrderPayload({ tpl, tariff, values, musicKey, customMusic, guests, guestGreeting, mode }) {
  const r = rulesOf(tariff)
  const list = r.guests ? guests : []
  return {
    template: tpl,
    ceremony: cerOf(tpl),
    tariff,
    price: totalPrice(tariff, list.length),
    source: mode,
    data: toInvitationData(tpl, values, { tariff, musicKey, customMusic }),
    guests: r.guests ? { list, greeting: guestGreeting || 'Hurmatli {ism}' } : null,
    // bepulda mehmon javoblari (kelaman / tilak) saqlanmaydi
    storeResponses: r.rsvp,
    customer: r.login ? { name: t(values.customer) || '', phone: t(values.phone) || '', note: t(values.note) || '' } : null,
  }
}

export function personalGreeting(pattern, name) {
  const p = (pattern || 'Hurmatli {ism}').trim()
  return p.includes('{ism}') ? p.replace('{ism}', name) : `${p} ${name}`
}
