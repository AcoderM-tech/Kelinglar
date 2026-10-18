// Dashboard uchun markazlashgan taklifnomalar, mehmonlar, tilaklar va statistika do'koni.
// Foydalanuvchi bir nechta taklifnoma yaratganda yoki mavjudlarini tanlaganda
// butun dashboard (Mehmonlar, Tilaklar, Analitika, Umumiy ko'rinish) o'sha taklifnomaga moslashadi.
import { useEffect, useState } from 'react'

const ACTIVE_SLUG_KEY = 'kelinglar:active-invitation-slug'
const MY_INVITATIONS_KEY = 'kelinglar:my-invitations'
const CUSTOM_GUESTS_KEY = 'kelinglar:custom-guests'
const CUSTOM_WISHES_KEY = 'kelinglar:custom-wishes'

export const DEFAULT_INVITATIONS = [
  {
    slug: 'namuna-muhr',
    title: 'Jasurbek & Malika',
    type: 'Nikoh to‘yi',
    date: '21 noyabr 2026',
    time: '18:00',
    venue: '“Yakkasaroy” to‘yxonasi, Toshkent',
    tariff: 'premium',
    tariffName: 'Premium',
    status: 'Faol / Yuborilgan',
    statusClass: 'success',
    daysLeft: 34,
    metrics: {
      totalGuests: 86,
      confirmed: 34,
      confirmedGrowth: '+39%',
      waiting: 44,
      waitingGrowth: '51%',
      declined: 8,
      declinedGrowth: '10%',
      views: 218,
      viewsGrowth: '↑ 18%',
      unique: 164,
      uniqueGrowth: '↑ 12%',
      avgTime: '1:45',
      confirmedPercent: 39,
      waitingPercent: 51,
      declinedPercent: 10,
    },
    guests: [
      {
        id: 1,
        name: 'Anvar Karimov',
        avatar: 'https://raw.githubusercontent.com/themeselection/sneat-bootstrap-html-admin-template-free/main/assets/img/avatars/1.png',
        group: 'Qarindoshlar',
        status: 'Kelaman',
        badgeClass: 'success',
        pax: 3,
        table: '№ 4 stol',
        time: '15 okt, 10:42',
        phone: '+998 90 123 45 67',
      },
      {
        id: 2,
        name: 'Nodira Xasanova',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&q=80',
        group: 'Hamkasblar',
        status: 'Kelaman',
        badgeClass: 'success',
        pax: 2,
        table: '№ 8 stol',
        time: '15 okt, 09:18',
        phone: '+998 93 456 78 90',
      },
      {
        id: 3,
        name: 'Dilshod Ergashev',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80',
        group: 'Do‘stlar',
        status: 'Kela olmayman',
        badgeClass: 'danger',
        pax: 0,
        table: '—',
        time: '14 okt, 20:06',
        phone: '+998 97 789 01 23',
      },
      {
        id: 4,
        name: 'Malika opa Sobirova',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80',
        group: 'Qarindoshlar',
        status: 'Javob kutilmoqda',
        badgeClass: 'warning',
        pax: 1,
        table: '№ 4 stol',
        time: '—',
        phone: '+998 91 234 56 78',
      },
      {
        id: 5,
        name: 'Sardor Rahimov',
        avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=100&q=80',
        group: 'Sinfdoshlar',
        status: 'Kelaman',
        badgeClass: 'success',
        pax: 4,
        table: '№ 6 stol',
        time: '14 okt, 17:30',
        phone: '+998 99 876 54 32',
      },
    ],
    wishes: [
      {
        id: 1,
        name: 'Nodira opa Rasulova',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&q=80',
        text: 'Baxtingiz abadiy bo‘lsin! Bir-biringizga suyanch bo‘lib, farzandlar rohatini ko‘ring. Yuzingizdan tabassum arimasin!',
        date: '15 okt, 09:18',
        event: 'Jasurbek & Malika',
      },
      {
        id: 2,
        name: 'Anvar aka Qodirov',
        avatar: 'https://raw.githubusercontent.com/themeselection/sneat-bootstrap-html-admin-template-free/main/assets/img/avatars/1.png',
        text: 'Yangi hayotingiz muborak bo‘lsin, doimo birgalikda eng yuksak marralarni zabt etinglar!',
        date: '14 okt, 20:06',
        event: 'Jasurbek & Malika',
      },
      {
        id: 3,
        name: 'Sardor & Nilufar',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80',
        text: 'Eng yaqin do‘stimizga eng chiroyli tilaklar. To‘y kuni albatta birga nishonlaymiz va raqsga tushamiz!',
        date: '14 okt, 18:42',
        event: 'Jasurbek & Malika',
      },
    ],
    bars: [
      { day: '1 okt', count: 32, height: 35 },
      { day: '3 okt', count: 48, height: 50 },
      { day: '5 okt', count: 38, height: 40 },
      { day: '7 okt', count: 65, height: 68 },
      { day: '9 okt', count: 52, height: 55 },
      { day: '11 okt', count: 82, height: 85 },
      { day: '13 okt', count: 64, height: 66 },
      { day: '15 okt', count: 96, height: 100 },
      { day: '17 okt', count: 72, height: 75 },
    ],
  },
  {
    slug: 'namuna-beshik',
    title: 'Omina',
    type: 'Beshik to‘yi',
    date: '5 dekabr 2026',
    time: '12:00',
    venue: '“Oqsaroy” restorani, Toshkent',
    tariff: 'bepul',
    tariffName: 'Bepul',
    status: 'Faol / Yuborilgan',
    statusClass: 'success',
    daysLeft: 48,
    metrics: {
      totalGuests: 42,
      confirmed: 28,
      confirmedGrowth: '+67%',
      waiting: 10,
      waitingGrowth: '24%',
      declined: 4,
      declinedGrowth: '9%',
      views: 94,
      viewsGrowth: '↑ 24%',
      unique: 76,
      uniqueGrowth: '↑ 19%',
      avgTime: '2:10',
      confirmedPercent: 67,
      waitingPercent: 24,
      declinedPercent: 9,
    },
    guests: [
      {
        id: 101,
        name: 'Rustam Jo‘rayev',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80',
        group: 'Qarindoshlar',
        status: 'Kelaman',
        badgeClass: 'success',
        pax: 2,
        table: '№ 2 stol',
        time: '16 okt, 11:15',
        phone: '+998 90 333 44 55',
      },
      {
        id: 102,
        name: 'Shahlo Karimova',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80',
        group: 'Qo‘shnilar',
        status: 'Kelaman',
        badgeClass: 'success',
        pax: 3,
        table: '№ 1 stol',
        time: '16 okt, 09:30',
        phone: '+998 91 555 66 77',
      },
      {
        id: 103,
        name: 'Farhod Alimov',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80',
        group: 'Hamkasblar',
        status: 'Javob kutilmoqda',
        badgeClass: 'warning',
        pax: 1,
        table: '№ 3 stol',
        time: '—',
        phone: '+998 93 111 22 33',
      },
      {
        id: 104,
        name: 'Gulnoza Rahimova',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&q=80',
        group: 'Qarindoshlar',
        status: 'Kelaman',
        badgeClass: 'success',
        pax: 2,
        table: '№ 2 stol',
        time: '15 okt, 18:20',
        phone: '+998 94 777 88 99',
      },
      {
        id: 105,
        name: 'Botir Qosimov',
        avatar: 'https://raw.githubusercontent.com/themeselection/sneat-bootstrap-html-admin-template-free/main/assets/img/avatars/1.png',
        group: 'Do‘stlar',
        status: 'Kela olmayman',
        badgeClass: 'danger',
        pax: 0,
        table: '—',
        time: '15 okt, 14:10',
        phone: '+998 97 999 00 11',
      },
    ],
    wishes: [
      {
        id: 201,
        name: 'Bibixonim aya',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&q=80',
        text: 'Kichkintoy Ominaxonning umri uzoq, rizqi butun bo‘lsin! Katta qiz bo‘lib, ota-onasining faxri bo‘lib yursin.',
        date: '16 okt, 12:40',
        event: 'Omina',
      },
      {
        id: 202,
        name: 'Kamola xola',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80',
        text: 'Beshik to‘yi muborak bo‘lsin! Ilohim baxtli, saodatli qiz bo‘lib, yurtimizga nafi tegadigan solihalardan bo‘lsin.',
        date: '16 okt, 10:15',
        event: 'Omina',
      },
      {
        id: 203,
        name: 'Jamshid tog‘a',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80',
        text: 'Jiyanimiz voyaga yetsin, baxtini bersin. Ota-onasi doim rohatini ko‘rsin!',
        date: '15 okt, 21:05',
        event: 'Omina',
      },
    ],
    bars: [
      { day: '1 okt', count: 12, height: 25 },
      { day: '3 okt', count: 18, height: 35 },
      { day: '5 okt', count: 24, height: 45 },
      { day: '7 okt', count: 32, height: 60 },
      { day: '9 okt', count: 28, height: 50 },
      { day: '11 okt', count: 44, height: 75 },
      { day: '13 okt', count: 38, height: 65 },
      { day: '15 okt', count: 56, height: 100 },
      { day: '17 okt', count: 48, height: 85 },
    ],
  },
  {
    slug: 'namuna-uzuk',
    title: 'Sardor & Nilufar',
    type: 'Fotiha to‘yi',
    date: '18 dekabr 2026',
    time: '16:00',
    venue: '“Navro‘z” to‘yxonasi, Samarqand',
    tariff: 'premium',
    tariffName: 'Premium',
    status: 'Qoralama',
    statusClass: 'warning',
    daysLeft: 61,
    metrics: {
      totalGuests: 25,
      confirmed: 12,
      confirmedGrowth: '+48%',
      waiting: 9,
      waitingGrowth: '36%',
      declined: 4,
      declinedGrowth: '16%',
      views: 56,
      viewsGrowth: '↑ 8%',
      unique: 42,
      uniqueGrowth: '↑ 5%',
      avgTime: '1:20',
      confirmedPercent: 48,
      waitingPercent: 36,
      declinedPercent: 16,
    },
    guests: [
      {
        id: 301,
        name: 'Akmal Mirzayev',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80',
        group: 'Do‘stlar',
        status: 'Kelaman',
        badgeClass: 'success',
        pax: 2,
        table: '№ 1 stol',
        time: '17 okt, 14:22',
        phone: '+998 90 111 22 44',
      },
      {
        id: 302,
        name: 'Madina Saidova',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&q=80',
        group: 'Qarindoshlar',
        status: 'Kelaman',
        badgeClass: 'success',
        pax: 2,
        table: '№ 2 stol',
        time: '17 okt, 12:10',
        phone: '+998 91 333 44 88',
      },
      {
        id: 303,
        name: 'Bobur Usmonov',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80',
        group: 'Sinfdoshlar',
        status: 'Javob kutilmoqda',
        badgeClass: 'warning',
        pax: 1,
        table: '—',
        time: '—',
        phone: '+998 93 555 77 99',
      },
    ],
    wishes: [
      {
        id: 401,
        name: 'Sanjar & Dilnoza',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80',
        text: 'Ikki yoshning fotiha to‘yi xayrli bo‘lsin! To‘ylar to‘ylarga ulansin, doimo baxt va quvonch hamrohingiz bo‘lsin.',
        date: '17 okt, 15:30',
        event: 'Sardor & Nilufar',
      },
      {
        id: 402,
        name: 'Umidbek',
        avatar: 'https://raw.githubusercontent.com/themeselection/sneat-bootstrap-html-admin-template-free/main/assets/img/avatars/1.png',
        text: 'Do‘stim, yangi qadam muborak! Bir umr baxtli bo‘linglar.',
        date: '17 okt, 13:45',
        event: 'Sardor & Nilufar',
      },
    ],
    bars: [
      { day: '1 okt', count: 6, height: 20 },
      { day: '3 okt', count: 10, height: 35 },
      { day: '5 okt', count: 15, height: 50 },
      { day: '7 okt', count: 18, height: 60 },
      { day: '9 okt', count: 22, height: 70 },
      { day: '11 okt', count: 20, height: 65 },
      { day: '13 okt', count: 26, height: 85 },
      { day: '15 okt', count: 30, height: 100 },
      { day: '17 okt', count: 24, height: 80 },
    ],
  },
]

/**
 * LocalStorage va standart ro'yxatni birlashtirib, taklifnomalarni oladi.
 */
export function getDashboardInvitations() {
  const customGuests = getStoredMap(CUSTOM_GUESTS_KEY)
  const customWishes = getStoredMap(CUSTOM_WISHES_KEY)

  let userCreated = []
  try {
    const raw = localStorage.getItem(MY_INVITATIONS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        userCreated = parsed.map(inv => {
          const names = inv.names || (inv.title ? [inv.title] : ['Mening taklifnomam'])
          const title = Array.isArray(names) ? names.join(' & ') : String(names)
          const guestCount = Array.isArray(inv.guests) ? inv.guests.length : 0
          const status = inv.status === 'active' ? 'Faol / Yuborilgan' : 'Qoralama / Kutilmoqda'
          const statusClass = inv.status === 'active' ? 'success' : 'warning'
          return {
            slug: inv.slug,
            title,
            type: inv.eventLabel || 'Tadbir',
            date: inv.datetime ? inv.datetime.replace('T', ' ') : 'Belgilanmagan',
            time: inv.datetime ? inv.datetime.slice(11, 16) : '—',
            venue: inv.venue?.name || inv.venue?.address || 'Manzil kiritilmagan',
            tariff: inv.tariff === 'bepul' ? 'bepul' : 'premium',
            tariffName: inv.tariff === 'bepul' ? 'Bepul' : 'Premium',
            status,
            statusClass,
            daysLeft: 30,
            metrics: {
              totalGuests: guestCount || 10,
              confirmed: Math.max(1, Math.round(guestCount * 0.4)),
              confirmedGrowth: '+40%',
              waiting: Math.max(1, Math.round(guestCount * 0.5)),
              waitingGrowth: '50%',
              declined: Math.max(0, Math.round(guestCount * 0.1)),
              declinedGrowth: '10%',
              views: 24,
              viewsGrowth: '↑ 10%',
              unique: 18,
              uniqueGrowth: '↑ 15%',
              avgTime: '1:30',
              confirmedPercent: 40,
              waitingPercent: 50,
              declinedPercent: 10,
            },
            guests: customGuests[inv.slug] || (inv.guests && inv.guests.length > 0 ? inv.guests : []),
            wishes: customWishes[inv.slug] || [],
            bars: [
              { day: '1 okt', count: 2, height: 15 },
              { day: '5 okt', count: 4, height: 30 },
              { day: '9 okt', count: 6, height: 45 },
              { day: '13 okt', count: 12, height: 80 },
              { day: '17 okt', count: 15, height: 100 },
            ],
          }
        })
      }
    }
  } catch (err) {
    console.error('Error loading my invitations:', err)
  }

  // Birlashtirish: foydalanuvchi yaratganlari tepada, namunaviy taklifnomalar esa pastda
  const seen = new Set()
  const list = []

  for (const inv of [...userCreated, ...DEFAULT_INVITATIONS]) {
    if (!seen.has(inv.slug)) {
      seen.add(inv.slug)
      // Maxsus saqlangan mehmonlar va tilaklar bo'lsa yangilaymiz
      const withCustom = {
        ...inv,
        guests: customGuests[inv.slug] || inv.guests,
        wishes: customWishes[inv.slug] || inv.wishes,
      }
      list.push(withCustom)
    }
  }

  return list
}

function getStoredMap(key) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

export function getActiveInvitationSlug() {
  try {
    const saved = localStorage.getItem(ACTIVE_SLUG_KEY)
    if (saved) return saved
  } catch { /* ignored */ }
  return DEFAULT_INVITATIONS[0].slug
}

export function setActiveInvitationSlug(slug) {
  try {
    localStorage.setItem(ACTIVE_SLUG_KEY, slug)
  } catch { /* ignored */ }
  window.dispatchEvent(new CustomEvent('kelinglar:active-invitation-changed', { detail: slug }))
}

/**
 * React hook: doimo joriy tanlangan taklifnomani va unga tegishli
 * ma'lumotlarni (mehmonlar, tilaklar, statistika) taqdim etadi.
 */
export function useActiveInvitation() {
  const [invitations, setInvitations] = useState(getDashboardInvitations)
  const [activeSlug, setActiveSlugState] = useState(getActiveInvitationSlug)

  useEffect(() => {
    const sync = () => {
      setInvitations(getDashboardInvitations())
      setActiveSlugState(getActiveInvitationSlug())
    }

    const onCustomEvent = e => {
      if (e.detail) setActiveSlugState(e.detail)
      setInvitations(getDashboardInvitations())
    }

    window.addEventListener('kelinglar:active-invitation-changed', onCustomEvent)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('kelinglar:active-invitation-changed', onCustomEvent)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const setActiveSlug = slug => {
    setActiveSlugState(slug)
    setActiveInvitationSlug(slug)
  }

  const activeInvitation =
    invitations.find(i => i.slug === activeSlug) ||
    invitations[0] ||
    DEFAULT_INVITATIONS[0]

  return {
    invitations,
    activeSlug: activeInvitation.slug,
    activeInvitation,
    setActiveSlug,
  }
}
