// Backend bilan aloqa. Backend hali yo'q — VITE_API_URL berilmagan bo'lsa so'rov "mock" rejimda
// brauzerning o'zida saqlanadi. Backend tayyor bo'lganda .env ga VITE_API_URL=https://api.kelinglar.uz
// yozish kifoya: so'rovlar shu yerdan haqiqiy serverga ketadi.
//
//   POST {API}/api/orders/            multipart/form-data
//     payload  — JSON (pastdagi buildOrderPayload)
//     music — o'z qo'shig'i (premium)   receipt — to'lov cheki (premium)
//     payload.data — { names, hosts, age, datetime, venue{name,address,mapUrl,lat,lng}, music, features, watermark }
//     payload.storeResponses — false bo'lsa (bepul) mehmon javoblari va tilaklari saqlanmaydi
//   javob: { id, slug, status: 'pending' | 'active', url }
//
//   PATCH {API}/api/invitations/:slug/   — tahrirlash (xuddi shu format)

import { FREE_DAYS } from '../config.js'

const API = (import.meta.env?.VITE_API_URL || '').replace(/\/$/, '')
export const API_MODE = API ? 'live' : 'mock'

function authHeaders() {
  try {
    const u = JSON.parse(localStorage.getItem('kelinglar:user'))
    return u?.token ? { Authorization: `Bearer ${u.token}` } : {}
  } catch { return {} }
}

function slugify(s) {
  const map = { 'ʻ': '', '‘': '', "'": '', 'ʼ': '', '’': '', 'sh': 'sh' }
  return (s || 'taklifnoma').toLowerCase().replace(/[ʻ‘'ʼ’]/g, m => map[m] ?? '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32) || 'taklifnoma'
}

/**
 * @param {object} payload  buildOrderPayload() natijasi
 * @param {Record<string, File|Blob|null>} files
 * @param {{ slug?: string }} opts  slug — tahrirlashda
 */
export async function submitOrder(payload, files = {}, opts = {}) {
  const fd = new FormData()
  fd.append('payload', JSON.stringify(payload))
  for (const [k, f] of Object.entries(files)) if (f) fd.append(k, f, f.name || k)

  if (API) {
    const url = opts.slug ? `${API}/api/invitations/${opts.slug}/` : `${API}/api/orders/`
    const res = await fetch(url, { method: opts.slug ? 'PATCH' : 'POST', body: fd, headers: authHeaders(), credentials: 'include' })
    if (!res.ok) {
      let msg = `Server xatosi (${res.status})`
      try { msg = (await res.json()).detail || msg } catch { /* not json */ }
      throw new Error(msg)
    }
    return res.json()
  }

  // ---- mock: backend yo'qligida xuddi shu so'rovni brauzerda saqlaymiz ----
  await new Promise(r => setTimeout(r, 450))
  const d = payload.data || {}
  const slug = opts.slug || `${slugify(d.names?.[0])}-${Date.now().toString(36)}`
  const free = payload.tariff === 'bepul'
  const record = {
    id: `inv-${Date.now()}`,
    slug,
    template: payload.template,
    ceremony: payload.ceremony,
    tariff: payload.tariff,
    price: payload.price,
    data: d,
    names: d.names,
    hosts: d.hosts,
    datetime: d.datetime,
    venue: d.venue,
    status: free ? 'active' : 'pending',
    watermark: free,
    storeResponses: payload.storeResponses,
    customer: payload.customer,
    // dashboarddagi "Mehmonlar" ro'yxati uchun shaxsiy havolalar
    guests: (payload.guests?.list || []).map((name, i) => ({
      id: i + 1, name, group: 'Shaxsiy havola', status: 'Kutilmoqda', badgeClass: 'warning', pax: 1, table: '—', time: '—', phone: '',
      link: `/i/${slug}?m=${String(i + 1).padStart(3, '0')}`,
    })),
    guestGreeting: payload.guests?.greeting,
    files: Object.keys(files).filter(k => files[k]),
    createdAt: new Date().toISOString(),
    expiresAt: free ? new Date(Date.now() + FREE_DAYS * 864e5).toISOString() : null,
  }
  // Bepul taklifnoma foydalanuvchiga bog'lanmaydi (kabinetda ko'rinmaydi), Premium — kabinetga
  const key = free ? 'kelinglar:free-invitations' : 'kelinglar:my-invitations'
  try {
    const list = JSON.parse(localStorage.getItem(key) || '[]').filter(x => x.slug !== slug)
    localStorage.setItem(key, JSON.stringify([record, ...list]))
  } catch { /* storage full */ }
  return { id: record.id, slug, status: record.status, url: `/i/${slug}`, mock: true }
}

/** Mock rejimda yaratilgan taklifnomani topish (backend kelganda GET /api/invitations/:slug/public/). */
export function findLocalInvitation(slug) {
  for (const key of ['kelinglar:my-invitations', 'kelinglar:free-invitations']) {
    try {
      const r = JSON.parse(localStorage.getItem(key) || '[]').find(x => x.slug === slug && x.data)
      if (r) return r
    } catch { /* ignore */ }
  }
  return null
}
