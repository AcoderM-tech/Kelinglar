// Saytning umumiy sozlamalari. Domen va admin almashganda faqat shu faylni o'zgartiring.
export const SITE = {
  name: 'Kelinglar',
  domain: 'kelinglar.acoderm.uz',
  // Buyurtmalar shu Telegram akkauntga boradi (@ belgisisiz). O'zingiznikiga almashtiring.
  adminTelegram: 'kelinglar_admin',
  adminPhone: '+998 00 000 00 00',
  // Ishlab chiquvchi (sayt pastida "Powered by")
  author: 'AcoderM',
  authorUrl: 'https://portfolio.acoderm.uz',
}

// Narxlar (so'mda). Ikki tarif: Bepul va Premium.
export const GUEST_LINK_PRICE = 2000 // Premium: har bir mehmonga ismli shaxsiy havola
export const FREE_DAYS = 3 // Bepul taklifnoma necha kun ochiq turadi

export const PRICES = [
  {
    id: 'bepul',
    name: 'Bepul',
    price: 0,
    tagline: "Tez va bepul",
    features: ['Istalgan shablon', 'Ism, sana, joy va xarita', 'Teskari sanoq va kalendar', 'Shablonning o‘z musiqasi', `${FREE_DAYS} kun ochiq, "Namuna" belgisi bilan`],
    cta: 'Bepul yaratish',
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 59900,
    featured: true,
    tagline: "To'liq o'zingizniki",
    features: ['Belgisiz, tadbir tugaguncha ochiq', "Kuy tanlash yoki o'z qo'shig'ingiz", '"Kelaman" javoblari va tilaklar', "Hammasi kabinetingizda saqlanadi", `Har mehmonga ismli havola — ${GUEST_LINK_PRICE.toLocaleString('ru-RU').replace(/\s/g, ' ')} so'mdan`],
    cta: 'Premium bilan yaratish',
  },
]

/** Premium umumiy narxi: tarif + shaxsiy havolalar. */
export const totalPrice = (tariff, guestCount = 0) =>
  (PRICES.find(p => p.id === tariff)?.price || 0) + (tariff === 'premium' ? Math.max(0, guestCount) * GUEST_LINK_PRICE : 0)
