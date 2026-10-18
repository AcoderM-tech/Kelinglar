// =====================================================================
//  MAROSIMLAR — har marosim uchun QAT'IY ma'lumotlar ro'yxati
// =====================================================================
//  Bir marosimning hamma shablonlari aynan shu maydonlarni oladi. Rasmlar va matnlar shablonda
//  qotirilgan: foydalanuvchi faqat 5–6 ta ma'lumot kiritadi, taklif matni ismlardan o'zi tuziladi.
//
//  fields — konstruktorda so'raladigan maydonlar (tartib bilan):
//    names    — ism(lar): labels.names ro'yxati nechta bo'lsa, shuncha ism
//    hosts    — taklif qiluvchilar (yo'q bo'lsa, hostsFrom() bilan avtomat)
//    age      — yosh / yubiley yili (extra.age)
//    date, time — sana va vaqt
//    venue    — joy nomi            address — manzil (ixtiyoriy)
//
//  message(inv) — taklif matni (ismlar bilan). Shablon o'z murojaatini (greeting) o'zi biladi.
//
//  YANGI SHABLON: templates/index.js da `cer: '<marosim id>'` bilan qo'shing — maydonlar shu yerdan olinadi.
// =====================================================================

const ning = s => (s ? `${s}ning` : '')
const pair = (n, sep = ' va ') => n.filter(Boolean).join(sep)

export const CEREMONIES = {
  toy: {
    label: "To'y",
    eventLabel: "Nikoh to'yi",
    fields: ['names', 'hosts', 'date', 'time', 'venue', 'address'],
    labels: { names: ['Kuyovning ismi', 'Kelinning ismi'], hosts: 'Taklif qiluvchi oilalar', venue: 'To‘yxona nomi', time: 'Boshlanish vaqti' },
    placeholders: { names: ['Jasurbek', 'Malika'], hosts: 'Karimovlar va Yusupovlar oilasi', venue: '"Gulshan" to‘yxonasi', address: 'Toshkent shahri, Chilonzor tumani' },
    message: inv => `Farzandlarimiz ${pair(inv.names)}ning nikoh to'yi munosabati bilan sizni tantanamizga taklif qilamiz. Hayotimizdagi eng quvonchli kunda yonimizda bo'ling va dasturxonimizga mehmon bo'ling.`,
  },
  fotiha: {
    label: 'Fotiha',
    eventLabel: "Fotiha to'yi",
    fields: ['names', 'hosts', 'date', 'time', 'venue', 'address'],
    labels: { names: ['Kuyovning ismi', 'Kelinning ismi'], hosts: 'Ikki oila nomidan', venue: 'Restoran / xonadon nomi', time: 'Boshlanish vaqti' },
    placeholders: { names: ['Sardor', 'Dilnoza'], hosts: 'Rahimovlar va Toshpo‘latovlar oilasi', venue: '"Navro‘z" restorani', address: 'Toshkent shahri, Yunusobod tumani' },
    message: inv => `Ikki oila bir dasturxon atrofida jam bo'lib, farzandlarimiz ${pair(inv.names)}ga oq fotiha beradi. Shu quvonchli kunda duolaringiz bilan yonimizda bo'ling.`,
  },
  nahor: {
    label: 'Nahor oshi',
    eventLabel: 'Nahor oshi',
    fields: ['names', 'hosts', 'date', 'time', 'venue', 'address'],
    labels: { names: ['Kuyovning ismi', 'Kelinning ismi'], hosts: 'Mezbon oila', venue: 'Choyxona / to‘yxona nomi', time: 'Osh vaqti (odatda 05:30–07:00)' },
    placeholders: { names: ['Bekzod', 'Madina'], hosts: 'Rahimovlar oilasi', venue: '"Bog‘ishamol" choyxonasi', address: 'Samarqand shahri, Registon ko‘chasi' },
    message: inv => `Farzandimiz ${inv.names[0] || ''}${inv.names[1] ? ` va kelinimiz ${inv.names[1]}` : ''}ning to'ylari munosabati bilan tong otishi bilan nahor oshiga marhamat qiling. Duolaringiz biz uchun eng katta baraka.`,
  },
  qizbazmi: {
    label: 'Qiz bazmi',
    eventLabel: 'Qiz bazmi',
    fields: ['names', 'hosts', 'date', 'time', 'venue', 'address'],
    labels: { names: ['Kelinchakning ismi'], hosts: 'Tashkilotchilar', venue: 'Lounge / kafe nomi', time: 'Bazm boshlanishi' },
    placeholders: { names: ['Madina'], hosts: 'Dugonalari', venue: '"Rosé" lounge', address: 'Toshkent shahri, Mirobod tumani' },
    message: inv => `${inv.names[0]} tez orada kelin bo'ladi! Qizlik davrining so'nggi bazmini birga nishonlaymiz: musiqa, raqs, sovg'alar va eng shirin tort.`,
  },
  beshik: {
    label: "Beshik to'y",
    eventLabel: "Beshik to'y",
    fields: ['names', 'hosts', 'date', 'time', 'venue', 'address'],
    labels: { names: ['Chaqaloqning ismi'], hosts: 'Ota-onasi', venue: 'Xonadon / to‘yxona nomi', time: 'Boshlanish vaqti' },
    placeholders: { names: ['Omina'], hosts: 'Aziz va Kamola', venue: 'Ota-onamiz xonadoni', address: 'Namangan shahri, Davlatobod mahallasi' },
    message: inv => `Oilamizga Alloh bergan eng shirin ne'mat — farzandimiz ${ning(inv.names[0])} beshik to'yi munosabati bilan sizni xonadonimizga taklif qilamiz. Uning birinchi bayramida duolaringiz bilan yonimizda bo'ling.`,
  },
  sunnat: {
    label: "Sunnat to'y",
    eventLabel: "Sunnat to'yi",
    fields: ['names', 'hosts', 'date', 'time', 'venue', 'address'],
    labels: { names: ['O‘g‘lingizning ismi'], hosts: 'Mezbon oila', venue: 'To‘yxona nomi', time: 'Boshlanish vaqti' },
    placeholders: { names: ['Muhammadali'], hosts: 'Ergashevlar oilasi', venue: '"Saroy" to‘yxonasi', address: 'Buxoro shahri, Navoiy shoh ko‘chasi' },
    message: inv => `O'g'limiz ${ning(inv.names[0])} sunnat to'yi munosabati bilan sizni bazmimizga taklif qilamiz. Kichkina shahzodamizning katta kunida duolaringiz bilan yonimizda bo'ling.`,
  },
  tugilgan: {
    label: "Tug'ilgan kun",
    eventLabel: "Tug'ilgan kun",
    fields: ['names', 'age', 'date', 'time', 'venue', 'address'],
    labels: { names: ['Bayram egasining ismi'], age: 'Nechanchi yosh', venue: 'Restoran / lounge nomi', time: 'Bazm boshlanishi' },
    placeholders: { names: ['Sevara'], age: '25', venue: '"Sky" lounge', address: 'Toshkent shahri, Shayxontohur tumani' },
    hostsFrom: inv => `${inv.names[0]} va do'stlari`,
    message: () => "Yana bir yil — yana bir sabab nishonlash uchun! Musiqa, mazali taomlar va eng yaqin odamlar. Sensiz bayram to'liq bo'lmaydi.",
  },
  yubiley: {
    label: 'Yubiley',
    eventLabel: 'Yubiley',
    fields: ['names', 'age', 'hosts', 'date', 'time', 'venue', 'address'],
    labels: { names: ['Yubilyarning ism-familiyasi'], age: 'Necha yillik yubiley', hosts: 'Taklif etuvchilar', venue: 'Restoran / banket zali', time: 'Boshlanish vaqti' },
    placeholders: { names: ['Abdulla Karimov'], age: '70', hosts: 'Farzandlari va nevaralari', venue: '"Versal" restorani', address: 'Toshkent shahri, Mirzo Ulug‘bek tumani' },
    message: inv => `Aziz insonimiz ${ning(inv.names[0])} ${(inv.extra?.age || inv.extra?.years) ? `${inv.extra.age || inv.extra.years} yillik ` : ''}yubileyi munosabati bilan sizni tantanali ziyofatga taklif qilamiz. Uning umr yo'lidagi eng aziz insonlar shu kuni bir dasturxonda jam bo'lsin.`,
  },
  iftor: {
    label: 'Iftorlik',
    eventLabel: 'Iftorlik',
    fields: ['names', 'date', 'time', 'venue', 'address'],
    labels: { names: ['Mezbon oila'], venue: 'Xonadon / restoran nomi', time: 'Iftor (shom) vaqti' },
    placeholders: { names: ['Rahimovlar oilasi'], venue: 'Rahimovlar xonadoni', address: 'Toshkent shahri, Mirobod tumani' },
    hostsFrom: inv => inv.names[0],
    tip: 'Vaqt o‘rniga iftor (shom) vaqtini yozing — sanoq aynan shu daqiqagacha ketadi. Hijriy sana o‘zi hisoblanadi.',
    message: () => "Muborak Ramazon oyining fayzli kechalaridan birida xonadonimizda iftorlik dasturxoni yozmoqchimiz. Ro'zangizni biz bilan birga ochishingizni so'raymiz.",
  },
  bitiruv: {
    label: 'Bitiruv',
    eventLabel: 'Bitiruv kechasi',
    fields: ['names', 'hosts', 'date', 'time', 'venue', 'address'],
    labels: { names: ['Kimlar bitiradi'], hosts: 'Maktab va sinf', venue: 'Banket zali / restoran', time: 'Kecha boshlanishi' },
    placeholders: { names: ['2027-yil bitiruvchilari'], hosts: '42-maktab, 11-"B" sinf', venue: '"Oqsaroy" banket zali', address: 'Toshkent shahri, Yakkasaroy tumani' },
    message: () => "Yillar davomida bir sinfda o'tgan darslar, kulgular va bir umrlik do'stlik. Maktab bilan xayrlashadigan, kattalar hayotiga qadam qo'yadigan kechamiz keldi. Eng chiroyli kiyimingni tayyorla!",
  },
}

export const CEREMONY_ORDER = ['toy', 'fotiha', 'nahor', 'qizbazmi', 'beshik', 'sunnat', 'tugilgan', 'yubiley', 'iftor', 'bitiruv']

/** Hijriy sana (Intl orqali, Toshkent vaqti). "13-Ramazon, 1448" */
export function hijriOf(date) {
  try {
    const d = new Date(`${date}T12:00:00+05:00`)
    const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(d)
    const get = t => +parts.find(p => p.type === t)?.value
    const months = ['Muharram', 'Safar', 'Rabiul-avval', 'Rabiul-oxir', 'Jumodul-avval', 'Jumodul-oxir', 'Rajab', 'Sha’bon', 'Ramazon', 'Shavvol', 'Zulqa’da', 'Zulhijja']
    const y = parseInt(parts.find(p => p.type === 'year')?.value, 10)
    return `${get('day')}-${months[get('month') - 1]}, ${y}`
  } catch { return '' }
}

/**
 * Foydalanuvchi ma'lumotini shablon namunasiga qo'shib, to'liq taklifnoma yasaydi.
 * base   — shablonning namuna taklifnomasi (rasmlar, musiqa, murojaat)
 * data   — { names, hosts, age, datetime, venue: {name, address, lat, lng} }
 */
export function materialize(base, data, cerId) {
  const c = CEREMONIES[cerId] || CEREMONIES.toy
  const inv = { ...base, extra: { ...(base.extra || {}) }, venue: { ...base.venue } }
  if (!data) return inv
  const count = (c.labels.names || ['Ism']).length
  if (Array.isArray(data.names) && data.names.some(s => s && String(s).trim())) {
    inv.names = Array.from({ length: count }, (_, i) => String(data.names[i] || '').trim() || base.names[i] || '').filter(Boolean)
  }
  if (data.age != null && String(data.age).trim()) inv.extra.age = inv.extra.years = Number(data.age) || inv.extra.age
  if (typeof data.hosts === 'string' && data.hosts.trim()) inv.hosts = data.hosts.trim()
  else if (c.hostsFrom && data.names) inv.hosts = c.hostsFrom(inv)
  if (data.datetime) inv.datetime = data.datetime
  if (data.venue) {
    inv.venue = { ...base.venue, ...Object.fromEntries(Object.entries(data.venue).filter(([, v]) => v !== undefined && v !== '')) }
    for (const k of ['lat', 'lng']) if (data.venue[k] === null) delete inv.venue[k]
  }
  if (cerId === 'bitiruv' && inv.hosts) inv.extra.school = inv.hosts.split(',')[0].trim()
  if (cerId === 'iftor') inv.extra.hijri = hijriOf(inv.datetime.slice(0, 10))
  inv.message = c.message(inv)
  if (data.music) inv.music = data.music
  if (data.features) inv.features = { ...inv.features, ...data.features }
  if (data.watermark != null) inv.watermark = data.watermark
  if (data.greeting) inv.greeting = data.greeting
  return inv
}
