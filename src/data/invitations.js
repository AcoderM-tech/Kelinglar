// Taklifnomalar ma'lumoti. Hozircha shu faylda, keyin xuddi shu shaklda API'dan keladi:
// GET /api/v2/invitations/<slug>/public/
//
// Yangi taklifnoma qo'shish: pastdagi namunalardan birini nusxalang, `slug`ni noyob qiling
// (8 ta tasodifiy harf yoki "ism-ism"), ma'lumotlarni o'zgartiring. Sayt manzili: /i/<slug>
//
// Maydonlar:
//   template      shablon kaliti (src/templates/index.js)
//   eventLabel    tadbir nomi: "Nikoh to'yi", "Nahor oshi", "Beshik to'y"...
//   names         1 yoki 2 ism (to'yda kelin-kuyov, tug'ilgan kunda bitta ism, iftorlikda mezbon)
//   hosts         taklif qiluvchilar
//   datetime      Toshkent vaqti, "YYYY-MM-DDTHH:MM"
//   cover         asosiy surat; gallery — qo'shimcha suratlar (har shablon o'zicha ishlatadi)
//   music         katalog kaliti (src/data/music.js) yoki "/music/fayl.mp3" yoki null
//   extra         faqat: age (tug'ilgan kun), years (yubiley), school (bitiruv), hijri (iftorlik — avtomat)
//   message       ismlardan avtomat tuziladi (src/data/ceremonies.js)
//   features      qaysi bo'limlar ko'rinadi
//   demo          true bo'lsa, javob va tilaklar hech qayerga yuborilmaydi

import { CEREMONIES } from './ceremonies.js'

// shablon → marosim (templates/index.js bilan bir xil; bu yerda lazy import'larsiz)
const TEMPLATES_CER = { muhr: 'toy', atlas: 'toy', nafis: 'toy', oqshom: 'toy', boston: 'toy', zarhal: 'toy', uzuk: 'fotiha', dasturxon: 'nahor', pushti: 'qizbazmi', beshik: 'beshik', shahzoda: 'sunnat', konfetti: 'tugilgan', oltin: 'yubiley', hilol: 'iftor', bitiruv: 'bitiruv' }

const U = (id) => `https://images.unsplash.com/photo-${id}`

export const PHOTOS = {
  goldFoil: U('1769489023955-61ccf6500de9'),
  goldWall: U('1578126074574-909c6b532009'),
  marble: U('1566041510394-cf7c8fe21800'),
  blackPaper: U('1721587887543-33e4fb11107d'),
  tornBlack: U('1661001032128-507b57ffd046'),
  whiteSilk: U('1606259458027-54d2a728b6ab'),
  pinkSilk: U('1653682786357-b269787ab4ea'),
  parchment: U('1603484477859-abe6a73f9366'),
}

export const invitations = [
  {
    slug: 'namuna-muhr',
    template: 'muhr',
    eventLabel: "Nikoh to'yi",
    names: ['Jasurbek', 'Malika'],
    hosts: 'Karimovlar va Yusupovlar oilasi',
    greeting: 'Qadrdonimiz',
    message: "Hayotimizdagi eng quvonchli kunda yonimizda bo'lishingizni istaymiz. Ikki qalbning bir oila bo'lib birlashishiga guvoh bo'ling va dasturxonimizga mehmon bo'ling.",
    datetime: '2026-11-21T18:00',
    durationHours: 5,
    venue: { name: '"Gulshan" to\'yxonasi', address: 'Toshkent shahri, Chilonzor tumani', lat: 41.2856, lng: 69.2034 },
    cover: U('1646568779353-b9d2b903b3e1'),
    gallery: [U('1615799998603-7c6270a45196'), U('1750479900503-0fa047183b94'), U('1754466511458-26a1d96d1c45'), U('1731994710373-849feb905390'), U('1774891937502-1e81281854eb'), U('1774891937673-9186e930a18e')],
    music: 'wedding-canon',
    extra: {},
    features: { countdown: true, rsvp: true, wishes: true },
    demo: true,
  },
  {
    slug: 'namuna-atlas',
    template: 'atlas',
    eventLabel: "Nikoh to'yi",
    names: ['Javohir', 'Gulnoza'],
    hosts: 'Ahmedovlar va Usmonovlar oilasi',
    greeting: 'Aziz mehmonimiz',
    message: '',
    datetime: '2026-12-26T18:00',
    durationHours: 5,
    venue: { name: '"Registon" to‘yxonasi', address: 'Samarqand shahri, Registon ko‘chasi', lat: 39.6548, lng: 66.9757 },
    // rasmlar shablonning o'zida qotirilgan
    cover: null,
    gallery: [],
    music: 'royal-hornpipe',
    extra: {},
    features: { countdown: true, rsvp: true, wishes: true },
    demo: true,
  },
  {
    slug: 'namuna-nafis',
    template: 'nafis',
    eventLabel: "Nikoh to'yi",
    names: ['Doniyor', 'Sevinch'],
    hosts: 'Qodirovlar va Nazarovlar oilasi',
    greeting: 'Qadrdonimiz',
    message: '',
    datetime: '2027-04-17T17:00',
    durationHours: 5,
    venue: { name: '"Bellissimo" restorani', address: 'Toshkent shahri, Mirzo Ulug‘bek tumani', lat: 41.3383, lng: 69.3346 },
    // rasmlar shablonning o'zida qotirilgan
    cover: null,
    gallery: [],
    music: 'engagement-nocturne',
    extra: {},
    features: { countdown: true, rsvp: true, wishes: true },
    demo: true,
  },
  {
    slug: 'namuna-oqshom',
    template: 'oqshom',
    eventLabel: "Nikoh to'yi",
    names: ['Shohruh', 'Mohinur'],
    hosts: 'Aliyevlar va Rasulovlar oilasi',
    greeting: 'Aziz mehmonimiz',
    message: '',
    datetime: '2026-12-12T19:00',
    durationHours: 5,
    venue: { name: '"Yulduz" to‘yxonasi', address: 'Toshkent shahri, Yunusobod tumani', lat: 41.3653, lng: 69.2849 },
    // rasmlar shablonning o'zida qotirilgan
    cover: null,
    gallery: [],
    music: 'romantic-traumerei',
    extra: {},
    features: { countdown: true, rsvp: true, wishes: true },
    demo: true,
  },
  {
    slug: 'namuna-boston',
    template: 'boston',
    eventLabel: "Nikoh to'yi",
    names: ['Akmal', 'Zarina'],
    hosts: 'Yo‘ldoshevlar va Mirzayevlar oilasi',
    greeting: 'Hurmatli mehmonimiz',
    message: '',
    datetime: '2027-05-22T17:30',
    durationHours: 5,
    venue: { name: '"Bog‘i Eram" to‘yxonasi', address: 'Farg‘ona shahri, Mustaqillik ko‘chasi', lat: 40.3864, lng: 71.7864 },
    // rasmlar shablonning o'zida qotirilgan
    cover: null,
    gallery: [],
    music: 'uplifting-morning',
    extra: {},
    features: { countdown: true, rsvp: true, wishes: true },
    demo: true,
  },
  {
    slug: 'namuna-zarhal',
    template: 'zarhal',
    eventLabel: "Nikoh to'yi",
    names: ['Timur', 'Laylo'],
    hosts: 'Sobirovlar va Hamidovlar oilasi',
    greeting: 'Muhtaram mehmonimiz',
    message: '',
    datetime: '2027-01-16T18:30',
    durationHours: 5,
    venue: { name: '"Grand Plaza" banket zali', address: 'Toshkent shahri, Shayxontohur tumani', lat: 41.3168, lng: 69.2486 },
    // rasmlar shablonning o'zida qotirilgan
    cover: null,
    gallery: [],
    music: 'wedding-canon',
    extra: {},
    features: { countdown: true, rsvp: true, wishes: true },
    demo: true,
  },
  {
    slug: 'namuna-uzuk',
    template: 'uzuk',
    eventLabel: 'Fotiha to\'yi',
    names: ['Sardor', 'Dilnoza'],
    hosts: 'Rahimovlar va Toshpo\'latovlar oilasi',
    greeting: 'Aziz mehmonimiz',
    message: "Ikki oila bir dasturxon atrofida jam bo'lib, farzandlarimizga oq fotiha beradi. Shu quvonchli kunda duolaringiz bilan yonimizda bo'ling.",
    datetime: '2026-11-07T17:00',
    durationHours: 4,
    venue: { name: '"Navro\'z" restorani', address: 'Toshkent shahri, Yunusobod tumani', lat: 41.3653, lng: 69.2849 },
    cover: U('1716366193038-495a3702fe22'),
    gallery: [U('1640405172860-076f1ef62ea5'), U('1603561591411-07134e71a2a9'), U('1606259457945-67dc66271ee6'), U('1582794543139-8ac9cb0f7b11'), U('1782038522267-3b820eb0a527'), U('1754894421792-d16ecf9befd1')],
    music: 'engagement-nocturne',
    extra: {},
    features: { countdown: true, rsvp: true, wishes: true },
    demo: true,
  },
  {
    slug: 'namuna-dasturxon',
    template: 'dasturxon',
    eventLabel: 'Nahor oshi',
    names: ['Bekzod', 'Madina'],
    hosts: 'Rahimovlar oilasi',
    greeting: 'Assalomu alaykum, aziz mehmon',
    message: "Farzandimiz Bekzod va kelinimiz Madinaning to'ylari munosabati bilan tong otishi bilan nahor oshiga marhamat qiling. Duolaringiz biz uchun eng katta baraka.",
    datetime: '2026-11-29T06:00',
    durationHours: 3,
    venue: { name: '"Bog\'ishamol" choyxonasi', address: 'Samarqand shahri, Registon ko\'chasi', lat: 39.6548, lng: 66.9757 },
    cover: U('1744137201111-f4a8a49d2853'),
    gallery: [U('1671048116810-6f885b2b35a5'), U('1785571903557-dce44dcf3eab'), U('1742973266609-7ef932ecd21a'), U('1748141951488-9c9fb9603daf'), U('1772758632889-b3518f24a4a7'), U('1699438998181-6919b903d2da'), U('1787386936576-4dd325814c35'), U('1727445231749-421ec9a87ffe')],
    music: 'nahor-spring',
    extra: {},
    features: { countdown: true, rsvp: true, wishes: true },
    demo: true,
  },
  {
    slug: 'namuna-pushti',
    template: 'pushti',
    eventLabel: 'Qiz bazmi',
    names: ['Madina'],
    hosts: 'Dugonalari',
    greeting: 'Dugonajon!',
    message: "Madina tez orada kelin bo'ladi! Qizlik davrining so'nggi bazmini birga nishonlaymiz: musiqa, raqs, sovg'alar va eng shirin tort.",
    datetime: '2026-11-14T19:00',
    durationHours: 4,
    venue: { name: '"Rosé" lounge', address: 'Toshkent shahri, Mirobod tumani', lat: 41.2995, lng: 69.2794 },
    cover: U('1764870536335-da999efa3560'),
    gallery: [U('1768776182359-75ecacc8735d'), U('1781268634102-69ad10973c3c'), U('1759646827349-bc2ac350d096'), U('1516463859456-ce782449bfe0'), U('1590174709246-f95754d54cc1'), U('1575178114667-c8a832c61f45')],
    music: 'girls-party',
    extra: {},
    features: { countdown: true, rsvp: true, wishes: true },
    demo: true,
  },
  {
    slug: 'namuna-beshik',
    template: 'beshik',
    eventLabel: "Beshik to'y",
    names: ['Omina'],
    hosts: 'Aziz va Kamola, bobo-buvilari',
    greeting: 'Hurmatli mehmon',
    message: "Oilamizga Alloh bergan eng shirin ne'mat — qizalog'imiz Omina uchun beshik to'yi qilmoqdamiz. Uning birinchi bayramida duolaringiz bilan yonimizda bo'ling.",
    datetime: '2026-12-05T12:00',
    durationHours: 3,
    venue: { name: 'Ota-onamiz xonadoni', address: 'Namangan shahri, Davlatobod mahallasi', lat: 40.9983, lng: 71.6726 },
    cover: U('1758783432009-195b0ef81faf'),
    gallery: [U('1582486225644-aeacf6aa0b1b'), U('1583254447142-b47f12dd4f80'), U('1693387369575-df25ef8424e7'), U('1601359865491-c47a8d93159d'), U('1776741146978-da63e6882c49'), U('1542901689-8917f44e3541')],
    music: 'lullaby',
    extra: {},
    features: { countdown: true, rsvp: true, wishes: true },
    demo: true,
  },
  {
    slug: 'namuna-shahzoda',
    template: 'shahzoda',
    eventLabel: "Sunnat to'yi",
    names: ['Muhammadali'],
    hosts: 'Ergashevlar oilasi',
    greeting: 'Hurmatli mehmonimiz',
    message: "O'g'limiz Muhammadalining sunnat to'yi munosabati bilan sizni bazmimizga taklif qilamiz. Kichkina shahzodamizning katta kunida duolaringiz bilan yonimizda bo'ling.",
    datetime: '2026-10-31T11:00',
    durationHours: 5,
    venue: { name: '"Saroy" to\'yxonasi', address: 'Buxoro shahri, Navoiy shoh ko\'chasi', lat: 39.7681, lng: 64.4556 },
    cover: U('1689889580395-9af8ef7e6868'),
    gallery: [U('1710362778612-caebfd6080c8'), U('1791601034026-35b1ccf5b4a9'), U('1696009169356-ec85d106d513'), U('1573765727997-e02883182ba7'), U('1777652564099-d2c1571a3cd9'), U('1757358678316-366733d1ebb1'), U('1779386753302-5ba6beb4c635')],
    music: 'royal-hornpipe',
    extra: {},
    features: { countdown: true, rsvp: true, wishes: true },
    demo: true,
  },
  {
    slug: 'namuna-konfetti',
    template: 'konfetti',
    eventLabel: "Tug'ilgan kun",
    names: ['Sevara'],
    hosts: 'Sevara va do\'stlari',
    greeting: 'Hey!',
    message: "Yana bir yil — yana bir sabab nishonlash uchun! Musiqa, mazali taomlar va eng yaqin odamlar. Sensiz bayram to'liq bo'lmaydi.",
    datetime: '2026-12-19T20:00',
    durationHours: 4,
    venue: { name: '"Sky" lounge, 22-qavat', address: 'Toshkent shahri, Shayxontohur tumani', lat: 41.3168, lng: 69.2486 },
    cover: U('1509047195427-622e84a66b4b'),
    gallery: [U('1568823577963-7f207be7f395'), U('1623638309606-e587fda3fb49'), U('1571099929153-5de3ae44be87'), U('1513546493312-0066d7de3fd2'), U('1647885672601-da4e2f8eaf94'), U('1577998474517-7eeeed4e448a')],
    music: 'birthday-party',
    extra: { age: 25 },
    features: { countdown: true, rsvp: true, wishes: true },
    demo: true,
  },
  {
    slug: 'namuna-oltin',
    template: 'oltin',
    eventLabel: 'Yubiley',
    names: ['Abdulla Karimov'],
    hosts: 'Farzandlari va nevaralari',
    greeting: 'Hurmatli mehmon',
    message: "Otamiz, bobomiz Abdulla Karimovning 70 yillik yubileyi munosabati bilan sizni tantanali ziyofatga taklif qilamiz. Uning umr yo'lidagi eng aziz insonlar shu kuni bir dasturxonda jam bo'lsin.",
    datetime: '2026-11-15T13:00',
    durationHours: 4,
    venue: { name: '"Versal" restorani', address: 'Toshkent shahri, Mirzo Ulug\'bek tumani', lat: 41.3383, lng: 69.3346 },
    cover: U('1781896719820-4e00ae065aae'),
    gallery: [U('1528569937393-ee892b976859'), U('1453828423292-392a660a502f'), U('1762354766818-733a2cef6485'), U('1760085161088-1fd24d5f2501'), U('1761437855598-011cf89b2ad4'), U('1763386599933-5a6fd4bf96d5'), U('1629197520635-16570fbd0bb3')],
    music: 'jubilee-waltz',
    extra: { years: 70, age: 70 },
    features: { countdown: true, rsvp: true, wishes: true },
    demo: true,
  },
  {
    slug: 'namuna-hilol',
    template: 'hilol',
    eventLabel: 'Iftorlik',
    names: ['Rahimovlar oilasi'],
    hosts: 'Rahimovlar oilasi',
    greeting: 'Ramazon muborak',
    message: "Muborak Ramazon oyining fayzli kechalaridan birida xonadonimizda iftorlik dasturxoni yozmoqchimiz. Ro'zangizni biz bilan birga ochishingizni so'raymiz.",
    datetime: '2027-02-20T18:05',
    durationHours: 3,
    venue: { name: 'Rahimovlar xonadoni', address: 'Toshkent shahri, Mirobod tumani', lat: 41.2961, lng: 69.2687 },
    cover: U('1779599790541-2f50889661ed'),
    gallery: [U('1760727466999-2a525d96ce6b'), U('1779599790640-cbc9ba801be8'), U('1593664028538-b8c65d4e2a91'), U('1761475878008-7754cf1a87ca'), U('1787386936551-385c74b7fd57'), U('1587617425953-9075d28b8c46')],
    music: 'iftar-steppes',
    extra: { hijri: '13-Ramazon, 1448' },
    features: { countdown: true, rsvp: true, wishes: true },
    demo: true,
  },
  {
    slug: 'namuna-bitiruv',
    template: 'bitiruv',
    eventLabel: 'Bitiruv kechasi',
    names: ['2027-yil bitiruvchilari'],
    hosts: '42-maktab, 11-"B" sinf',
    greeting: 'Bitiruvchi!',
    message: "11 yil, minglab darslar va bir umrlik do'stlik. Maktab bilan xayrlashadigan, kattalar hayotiga qadam qo'yadigan kechamiz keldi. Eng chiroyli kiyimingni tayyorla!",
    datetime: '2027-05-29T19:00',
    durationHours: 5,
    venue: { name: '"Oqsaroy" banket zali', address: 'Toshkent shahri, Yakkasaroy tumani', lat: 41.2894, lng: 69.2512 },
    cover: U('1517263904808-5dc91e3e7044'),
    gallery: [U('1627556704290-2b1f5853ff78'), U('1541339907198-e08756dedf3f'), U('1617298748161-f59f6096f130'), U('1763429491276-1df47d99f601'), U('1514439827219-9137a0b99245'), U('1672198533947-4a615da3c589')],
    music: 'graduation-egmont',
    extra: { school: '42-maktab' },
    features: { countdown: true, rsvp: true, wishes: true },
    demo: true,
  },
]

// Taklif matni ismlardan avtomat tuziladi (src/data/ceremonies.js)
for (const inv of invitations) {
  const cer = TEMPLATES_CER[inv.template]
  if (cer) inv.message = CEREMONIES[cer].message(inv)
}

export function findInvitation(slug) {
  return invitations.find(i => i.slug === slug) || null
}

/** Shablonning namuna taklifnomasi. */
export function demoOf(templateKey) {
  return invitations.find(i => i.template === templateKey && i.demo) || null
}

export const SAMPLE_WISHES = [
  { name: 'Dilshod aka', text: "Baxtingiz abadiy bo'lsin, oilangizga tinchlik va farovonlik tilaymiz!" },
  { name: 'Nodira opa', text: "Bu quvonchli kun muborak bo'lsin! Albatta boramiz, ilohim bundan ham katta to'ylar ko'raylik." },
  { name: 'Sinfdoshlar', text: "Eng yaxshi tilaklar bilan! Albatta boramiz, kutib turinglar." },
]
