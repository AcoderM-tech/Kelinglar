// Saytning umumiy sozlamalari. Domen va admin almashganda faqat shu faylni o'zgartiring.
export const SITE = {
  name: 'Kelinglar',
  domain: 'kelinglar.acoderm.uz',
  // Buyurtmalar shu Telegram akkauntga boradi (@ belgisisiz). O'zingiznikiga almashtiring.
  adminTelegram: 'kelinglar_admin',
  adminPhone: '+998 00 000 00 00',
}

// Narxlar (so'mda). price: 0 — bepul tarif.
export const PRICES = [
  {
    id: 'bepul',
    name: 'Bepul',
    price: 0,
    tagline: "Sinab ko'rish uchun",
    features: ['Istalgan shablon', 'Ism, sana, manzil va xarita', 'Teskari sanoq va kalendar', 'Musiqasiz, "Kelinglar" belgisi bilan', 'Tadbirdan keyin 7 kun ochiq'],
    cta: 'Bepul boshlash',
  },
  {
    id: 'standart',
    name: 'Standart',
    price: 50000,
    featured: true,
    tagline: "Ko'pchilik shuni tanlaydi",
    features: ['Barcha 10 ta shablon', "12 ta kuydan birini tanlash", '"Kelaman" javoblari Telegram\'ga', 'Tilaklar sahifasi', 'Belgisiz, 3 oy ochiq'],
    cta: 'Standartni tanlash',
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 100000,
    tagline: "To'liq o'zingizniki",
    features: ['Standartdagi hammasi', "O'z qo'shig'ingiz va suratlaringiz", 'Har mehmonga ismli shaxsiy havola', "Mehmonlar ro'yxati (Excel)", '3 soatda tayyor, ustuvor yordam'],
    cta: 'Premiumni tanlash',
  },
]
