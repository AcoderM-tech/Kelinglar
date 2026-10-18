import { Suspense, useEffect, useMemo, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { findInvitation, demoOf } from '../data/invitations.js'
import { materialize } from '../data/ceremonies.js'
import { findLocalInvitation } from '../lib/api.js'
import { personalGreeting } from '../builder/engine.js'
import { FREE_DAYS } from '../config.js'
import { TEMPLATES } from '../templates/index.js'
import NotFound from './NotFound.jsx'

// ?preview=1           — darvozasiz ochiladi (bosh sahifadagi telefonlar uchun)
// ?embed=1             — darvoza bor, lekin silliq skroll o'chiq (iframe ichida avtomatik)
// ?names=Ali|Vali      — ismlarni vaqtincha almashtiradi
// postMessage({ type: 'kelinglar:patch', patch: {...} }) — iframe ichida ma'lumotni jonli almashtirish
//   (bosh sahifadagi "Taklifnoma yaratish" konstruktori shu orqali ishlaydi).

const str = (v, n = 400) => (typeof v === 'string' ? v.slice(0, n) : undefined)
const safeUrl = (u) => (typeof u === 'string' && /^(blob:|https:\/\/)/.test(u) ? u : undefined)

/** Tashqaridan kelgan ma'lumotni tozalab, namunaga qo'shadi. */
function applyPatch(base, p) {
  if (!p) return base
  const out = { ...base }
  if (Array.isArray(p.names)) {
    const n = p.names.map(x => str(x, 40)?.trim()).filter(Boolean).slice(0, 2)
    if (n.length) out.names = n
  }
  for (const k of ['hosts', 'greeting', 'message', 'eventLabel']) {
    if (str(p[k])?.trim()) out[k] = str(p[k], k === 'message' ? 2000 : 300)
  }
  if (typeof p.datetime === 'string') {
    const dt = p.datetime.trim()
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(dt)) {
      out.datetime = dt.slice(0, 16)
    }
  }
  if (p.venue) {
    out.venue = { ...base.venue, ...Object.fromEntries(['name', 'address'].map(k => [k, str(p.venue[k], 160)?.trim() || base.venue[k]])) }
    // koordinata: son bo'lsa — yangi nuqta; null bo'lsa — joy o'zgargan, eski nuqta o'chiriladi
    for (const k of ['lat', 'lng']) {
      if (typeof p.venue[k] === 'number' && isFinite(p.venue[k])) out.venue[k] = p.venue[k]
      else if (p.venue[k] === null) delete out.venue[k]
    }
  }
  if (Array.isArray(p.program) && p.program.length) {
    out.program = p.program.slice(0, 8).map(r => ({ time: str(r.time, 5) || '', title: str(r.title, 80) || '', note: str(r.note, 80) }))
  }
  if (p.extra && typeof p.extra === 'object') {
    const ex = { ...(base.extra || {}) }
    for (const [k, v] of Object.entries(p.extra)) {
      if (k === 'timeline' && Array.isArray(v) && v.length) ex.timeline = v.slice(0, 8).map(r => ({ year: parseInt(r.year, 10) || 0, title: str(r.title, 80) || '' }))
      else if (typeof v === 'number' && isFinite(v)) ex[k] = v
      else if (str(v)?.trim()) ex[k] = str(v, 80)
    }
    out.extra = ex
  }
  if (p.cover === null) {
    out.cover = base.cover
  } else {
    const cover = safeUrl(p.cover)
    if (cover) out.cover = cover
  }
  // premium: bo'lim suratlari — berilmagan slotlar namunadagi suratda qoladi
  if (Array.isArray(p.gallery) && base.gallery) {
    out.gallery = base.gallery.map((u, i) => safeUrl(p.gallery[i]) || u)
  }
  if (typeof p.music === 'string' && (/^blob:/.test(p.music) || /^[a-z0-9-]{2,40}$/.test(p.music))) out.music = p.music
  return out
}

/** Konstruktor qadami o'zgarganda — tegishli bo'limni telefon ekraniga keltiradi. */
function scrollToTarget({ selector, top, bottom }) {
  const H = document.documentElement
  if (top) return window.scrollTo({ top: 0, behavior: 'smooth' })
  if (bottom) return window.scrollTo({ top: H.scrollHeight, behavior: 'smooth' })
  for (const s of [].concat(selector || [])) {
    let el = null
    try { el = document.querySelector(s) } catch { /* noto'g'ri selektor */ }
    if (!el) continue
    // GSAP pin bo'lgan bo'limlarda o'rab turgan spacer'ning boshiga boramiz
    const box = el.parentElement?.classList.contains('pin-spacer') ? el.parentElement : el
    const r = box.getBoundingClientRect()
    const y = r.top + window.scrollY
    // ekranga sig'adigan bo'lim — o'rtaga, kattasi — boshidan
    const target = r.height < innerHeight * 0.92 ? y - (innerHeight - r.height) / 2 : y
    window.scrollTo({ top: Math.max(0, target), behavior: 'smooth' })
    return
  }
}

/** ?d= — konstruktordagi "ko'rib chiqish" ma'lumoti (base64url JSON). */
function readPreviewData(raw) {
  if (!raw) return null
  try {
    const json = decodeURIComponent(escape(atob(raw.replace(/-/g, '+').replace(/_/g, '/'))))
    const d = JSON.parse(json)
    return d && typeof d === 'object' ? d : null
  } catch { return null }
}

/** Taklifnoma manbasi: namuna (demo) yoki foydalanuvchi yaratgani (hozircha mock — brauzerda). */
function resolveInvitation(slug, params) {
  const demo = findInvitation(slug)
  if (demo) {
    const d = readPreviewData(params.get('d'))
    return { inv: d ? materialize(demo, d, TEMPLATES[demo.template]?.cer) : demo }
  }
  const rec = findLocalInvitation(slug)
  if (!rec) return { inv: null }
  if (rec.expiresAt && Date.parse(rec.expiresAt) < Date.now()) return { inv: null, expired: true }
  const base = demoOf(rec.template)
  if (!base) return { inv: null }
  const inv = materialize(base, rec.data, rec.ceremony || TEMPLATES[rec.template]?.cer)
  inv.slug = rec.slug
  inv.demo = false
  // shaxsiy havola: ?m=007 → 7-mehmon
  const m = parseInt(params.get('m'), 10)
  const guest = m && rec.guests?.[m - 1]
  if (guest) inv.greeting = personalGreeting(rec.guestGreeting, guest.name)
  return { inv }
}

export default function InvitationPage() {
  const { slug } = useParams()
  const [params] = useSearchParams()
  const preview = params.get('preview') === '1'
  const embed = preview || params.get('embed') === '1' || window.self !== window.top
  const [{ inv: base, expired }] = useState(() => resolveInvitation(slug, params))
  const [patch, setPatch] = useState(() => {
    const n = params.get('names')
    return n ? { names: n.split('|') } : null
  })
  const [ver, setVer] = useState(0)

  useEffect(() => {
    if (!embed) return
    const on = (e) => {
      if (e.origin !== location.origin) return
      if (e.data?.type === 'kelinglar:patch') { setPatch(e.data.patch || null); setVer(v => v + 1) }
      if (e.data?.type === 'kelinglar:names') { setPatch(p => ({ ...p, names: e.data.names || [] })); setVer(v => v + 1) }
      if (e.data?.type === 'kelinglar:scroll_to') scrollToTarget(e.data)
    }
    addEventListener('message', on)
    parent !== window && parent.postMessage({ type: 'kelinglar:ready' }, location.origin)
    return () => removeEventListener('message', on)
  }, [embed])

  const inv = useMemo(() => (base ? applyPatch(base, patch) : null), [base, patch])
  const tpl = inv && TEMPLATES[inv.template]

  useEffect(() => {
    if (inv) document.title = `${inv.names.join(' & ')} — ${inv.eventLabel}`
    if (embed && ver && parent !== window) {
      const t = setTimeout(() => parent.postMessage({ type: 'kelinglar:rendered', ver }, location.origin), 250)
      return () => clearTimeout(t)
    }
  }, [inv, ver, embed])

  if (expired) return <NotFound text={`Bu bepul taklifnomaning ${FREE_DAYS} kunlik muddati tugagan.`} />
  if (!inv || !tpl) return <NotFound text="Bu taklifnoma topilmadi. Havolani tekshirib ko'ring." />
  const Template = tpl.component
  return (
    <Suspense fallback={<div className="invite-loading" aria-label="Yuklanmoqda" />}>
      <Template key={inv.slug} inv={inv} preview={preview} embed={embed} />
      {inv.watermark && (
        <a className="kl-watermark" href="/" target="_blank" rel="noopener" aria-label="Kelinglar — bepul namuna">
          <b>Namuna</b><span>kelinglar.uz orqali yaratilgan</span>
        </a>
      )}
    </Suspense>
  )
}
