import { lazy } from 'react'

// Har bir shablon alohida faylga bo'linadi: mehmon faqat o'z shablonini yuklaydi.
const Muhr = lazy(() => import('./Muhr.jsx'))
const Uzuk = lazy(() => import('./Uzuk.jsx'))
const Dasturxon = lazy(() => import('./Dasturxon.jsx'))
const Pushti = lazy(() => import('./Pushti.jsx'))
const Beshik = lazy(() => import('./Beshik.jsx'))
const Shahzoda = lazy(() => import('./Shahzoda.jsx'))
const Konfetti = lazy(() => import('./Konfetti.jsx'))
const Oltin = lazy(() => import('./Oltin.jsx'))
const Hilol = lazy(() => import('./Hilol.jsx'))
const Bitiruv = lazy(() => import('./Bitiruv.jsx'))
const Atlas = lazy(() => import('./Atlas.jsx'))
const Nafis = lazy(() => import('./Nafis.jsx'))
const Oqshom = lazy(() => import('./Oqshom.jsx'))
const Boston = lazy(() => import('./Boston.jsx'))
const Zarhal = lazy(() => import('./Zarhal.jsx'))

// Yangi shablon qo'shish: komponentni yozing va shu ro'yxatga qo'shing.
// cer — marosim (src/data/ceremonies.js): qaysi ma'lumotlar so'ralishi va bosh sahifadagi filtr shundan.
// poster — karuseldagi muqova surati (namunada cover bo'lmasa); ceremony — ko'rinadigan nom; accent / bg / ink — ko'rgazma ranglari; demo — namuna taklifnoma slug'i.
export const TEMPLATES = {
  muhr: {
    cer: 'toy', component: Muhr, name: 'Muhr', ceremony: "To'y", demo: 'namuna-muhr', accent: '#7a1e2c', bg: '#efe8dd', ink: '#2a1a17',
    note: "Haqiqiy konvert surati ochiladi, qopqog'i 3D ko'tariladi. Zig'ir qog'oz, oltin folga harflar, karta-to'plam kabi varaqlanadi.",
    tags: ['Konvert', 'Oltin folga', 'Karta to\'plami'],
  },
  atlas: {
    cer: 'toy', component: Atlas, name: 'Atlas', ceremony: "To'y", demo: 'namuna-atlas', poster: 'https://images.unsplash.com/photo-1787472259538-4fd24f93996c', accent: '#b8862f', bg: '#1b1f4b', ink: '#f4ecdc',
    note: "Samarqand ipagi va koshinlar: atlas pardasi ochiladi, oltin kashta naqshlari skroll bilan chiziladi.",
    tags: ['Atlas ipak', 'Koshin', 'Oltin kashta'],
  },
  nafis: {
    cer: 'toy', component: Nafis, name: 'Nafis', ceremony: "To'y", demo: 'namuna-nafis', poster: 'https://images.unsplash.com/photo-1529635322560-e767888a1583', accent: '#1f1f1c', bg: '#f6f3ee', ink: '#1f1f1c',
    note: "Moda jurnali minimalizmi: ulkan serif harflar, oq gullar, plyonka donasi va sekin ochiladigan suratlar.",
    tags: ['Editorial', 'Minimal', 'Plyonka'],
  },
  oqshom: {
    cer: 'toy', component: Oqshom, name: 'Oqshom', ceremony: "To'y", demo: 'namuna-oqshom', poster: 'https://images.unsplash.com/photo-1514770643069-54183731a981', accent: '#d9b56a', bg: '#0b1230', ink: '#efe9da',
    note: "Yulduzli osmon ostida: ismlar bosh harflari burjga aylanadi, oy fazalari to'y kunigacha sanaydi.",
    tags: ['Yulduzlar', 'Burj', 'Oy'],
  },
  boston: {
    cer: 'toy', component: Boston, name: "Bo'ston", ceremony: "To'y", demo: 'namuna-boston', poster: 'https://images.unsplash.com/photo-1670529776180-60e4132ab90c', accent: '#5f7a52', bg: '#f1ede2', ink: '#2c3326',
    note: "Gullagan bog' va oltin soat: gerbariy kartochkalar, skroll bilan o'sadigan novdalar va ravoqlar.",
    tags: ["Bog'", 'Gerbariy', 'Ravoq'],
  },
  zarhal: {
    cer: 'toy', component: Zarhal, name: 'Zarhal', ceremony: "To'y", demo: 'namuna-zarhal', poster: 'https://images.unsplash.com/photo-1780593116478-c46838f86523', accent: '#d4af37', bg: '#0c0c0c', ink: '#f3ead3',
    note: "Art Deco saroyi: qora marmar, oltin geometriya, ochiladigan eshiklar va shampan minorasi.",
    tags: ['Art Deco', 'Marmar', 'Oltin'],
  },
  uzuk: {
    cer: 'fotiha', component: Uzuk, name: 'Uzuk', ceremony: 'Fotiha', demo: 'namuna-uzuk', accent: '#b0546a', bg: '#f4e9e4', ink: '#2b1d22',
    note: "Moda jurnali muqovasi kabi. Sanani oltin qatlamni tirnab ochasiz, sahifalar jurnal varag'idek almashadi.",
    tags: ['Jurnal muqovasi', 'Tirnab ochish', 'Editorial'],
  },
  dasturxon: {
    cer: 'nahor', component: Dasturxon, name: 'Dasturxon', ceremony: 'Nahor oshi', demo: 'namuna-dasturxon', accent: '#1d4f8f', bg: '#f3ead9', ink: '#1c1a2e',
    note: "Registonda tong otadi: kechqurungi surat skroll bilan quyosh nuriga to'ladi. Rishton kosasi, adras va non.",
    tags: ['Tong otishi', 'Registon', 'Rishton'],
  },
  pushti: {
    cer: 'qizbazmi', component: Pushti, name: 'Pushti', ceremony: 'Qiz bazmi', demo: 'namuna-pushti', accent: '#ff3d8b', bg: '#ffd9e8', ink: '#1a0b12',
    note: "Y2K moda kollaji: suratlarni barmoq bilan surib tashlaysiz, stikerlar, yugurib turgan yozuvlar.",
    tags: ['Kollaj', 'Stikerlar', 'Y2K'],
  },
  beshik: {
    cer: 'beshik', component: Beshik, name: 'Beshik', ceremony: "Beshik to'y", demo: 'namuna-beshik', accent: '#9a86c9', bg: '#f2eef8', ink: '#2c2a3a',
    note: "Bulutlar orasida beshik osmasi tebranadi, musiqiy quti allasi chalinadi. Chaqaloq haqida kichik guvohnoma.",
    tags: ['Osma o\'yinchoq', 'Bulutlar', 'Alla'],
  },
  shahzoda: {
    cer: 'sunnat', component: Shahzoda, name: 'Shahzoda', ceremony: "Sunnat to'y", demo: 'namuna-shahzoda', accent: '#c9a24b', bg: '#0d1b3d', ink: '#f3ead2',
    note: "Shohona ko'k va oltin. Gumbaz naqshi skroll bilan aylanadi, oq ot surati oltin ramkada.",
    tags: ['Gumbaz naqshi', 'Oq ot', 'Oltin ramka'],
  },
  konfetti: {
    cer: 'tugilgan', component: Konfetti, name: 'Konfetti', ceremony: "Tug'ilgan kun", demo: 'namuna-konfetti', accent: '#ff5a1f', bg: '#111111', ink: '#f6f2ea',
    note: "Katta raqamlar ichida surat, shamlarni bosib o'chirasiz, VIP chipta bilan javob berasiz.",
    tags: ['Shamni o\'chirish', 'VIP chipta', 'Neon'],
  },
  oltin: {
    cer: 'yubiley', component: Oltin, name: 'Oltin yillar', ceremony: 'Yubiley', demo: 'namuna-oltin', accent: '#c6a15b', bg: '#0f2a22', ink: '#efe6d2',
    note: "Yashil baxmal va oltin. Umr yo'li yillar bo'ylab gorizontal varaqlanadi, eski albom suratlari.",
    tags: ['Umr yo\'li', 'Albom', 'Baxmal'],
  },
  hilol: {
    cer: 'iftor', component: Hilol, name: 'Hilol', ceremony: 'Iftorlik', demo: 'namuna-hilol', accent: '#e8b45a', bg: '#0b1426', ink: '#f2e8d5',
    note: "Fonuslar skroll bilan yonadi, iftorgacha qolgan vaqt sanaladi. Ruq'a xatidagi tabrik.",
    tags: ['Fonuslar', 'Iftor sanog\'i', 'Arabeska'],
  },
  bitiruv: {
    cer: 'bitiruv', component: Bitiruv, name: 'Bitiruv', ceremony: 'Bitiruv kechasi', demo: 'namuna-bitiruv', accent: '#d8d8e0', bg: '#060608', ink: '#f2f2f5',
    note: "Disko shar nurlari, xrom harflar va yirtib olinadigan bitiruv chiptasi.",
    tags: ['Disko shar', 'Xrom', 'Chipta'],
  },
}
