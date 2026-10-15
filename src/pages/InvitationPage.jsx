import { Suspense, useEffect, useMemo, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { findInvitation } from '../data/invitations.js'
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
  for (const k of ['hosts', 'greeting', 'message', 'eventLabel']) if (str(p[k])?.trim()) out[k] = str(p[k], k === 'message' ? 600 : 120)
  if (typeof p.datetime === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(p.datetime)) out.datetime = p.datetime
  if (p.venue) out.venue = { ...base.venue, ...Object.fromEntries(['name', 'address'].map(k => [k, str(p.venue[k], 120)?.trim() || base.venue[k]])) }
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
  const cover = safeUrl(p.cover)
  if (cover) out.cover = cover
  if (typeof p.music === 'string') out.music = p.music
  return out
}

export default function InvitationPage() {
  const { slug } = useParams()
  const [params] = useSearchParams()
  const preview = params.get('preview') === '1'
  const embed = preview || params.get('embed') === '1' || window.self !== window.top
  const base = findInvitation(slug)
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

  if (!inv || !tpl) return <NotFound text="Bu taklifnoma topilmadi. Havolani tekshirib ko'ring." />
  const Template = tpl.component
  return (
    <Suspense fallback={<div className="invite-loading" aria-label="Yuklanmoqda" />}>
      {/* yangi ma'lumot kelganda shablon qaytadan quriladi — animatsiyalar ham yangi matn bilan */}
      <Template key={`${inv.slug}:${ver}`} inv={inv} preview={preview} embed={embed} />
    </Suspense>
  )
}
