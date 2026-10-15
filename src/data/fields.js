// Har bir shablon uchun konstruktorda so'raladigan ma'lumotlar.
// names   — ism maydonlari (1 yoki 2 ta)
// hosts   — taklif qiluvchilar maydoni nomi (null bo'lsa so'ralmaydi, names[0] ishlatiladi)
// extra   — shablonga xos maydonlar: type: text | number | date | timeline
// tip     — foydalanuvchiga kichik maslahat
export const FIELDS = {
  muhr: {
    names: ['Kuyovning ismi', 'Kelinning ismi'], hosts: 'Taklif qiluvchi oilalar',
    extra: [{ k: 'dressCode', label: 'Kiyinish uslubi', ph: 'Klassik, oq-qora' }],
  },
  uzuk: {
    names: ['Kuyovning ismi', 'Kelinning ismi'], hosts: 'Ikki oila',
    extra: [],
    tip: "Fotihada sana mehmondan yashirin turadi — u oltin qatlamni tirnab ochadi.",
  },
  dasturxon: {
    names: ['Kuyovning ismi', 'Kelinning ismi'], hosts: 'Mezbon oila',
    extra: [],
    tip: "Nahor oshi tongda bo'ladi — odatda 05:30 dan 07:00 gacha.",
  },
  pushti: {
    names: ['Kelinchakning ismi'], hosts: 'Tashkilotchilar',
    extra: [{ k: 'dressCode', label: 'Dress-kod', ph: 'Pushti yoki oq' }],
  },
  beshik: {
    names: ['Chaqaloqning ismi'], hosts: 'Ota-onasi va yaqinlari',
    extra: [
      { k: 'born', label: "Tug'ilgan sanasi", type: 'date' },
      { k: 'weight', label: "Tug'ilgandagi vazni", ph: '3,4 kg' },
      { k: 'parents', label: 'Ota-onasi', ph: 'Aziz va Kamola' },
    ],
  },
  shahzoda: {
    names: ["O'g'lingizning ismi"], hosts: 'Mezbon oila',
    extra: [{ k: 'age', label: 'Yoshi', type: 'number', ph: '7' }],
  },
  konfetti: {
    names: ["Bayram egasining ismi"], hosts: 'Kimdan',
    extra: [
      { k: 'age', label: 'Nechanchi yosh', type: 'number', ph: '25' },
      { k: 'dressCode', label: 'Dress-kod', ph: 'Yorqin ranglar' },
    ],
  },
  oltin: {
    names: ['Yubilyarning ism-familiyasi'], hosts: 'Taklif qiluvchilar',
    extra: [
      { k: 'years', label: 'Necha yillik yubiley', type: 'number', ph: '70' },
      { k: 'timeline', label: "Umr yo'li — yil va voqea", type: 'timeline' },
    ],
  },
  hilol: {
    names: ['Mezbon oila'], hosts: null,
    extra: [{ k: 'hijri', label: 'Hijriy sana', ph: '13-Ramazon, 1448' }],
    timeLabel: 'Iftor vaqti',
    tip: "Vaqt o'rniga iftor (shom) vaqtini yozing — sanoq aynan shu daqiqagacha ketadi.",
  },
  bitiruv: {
    names: ['Kimlar bitiradi'], hosts: 'Maktab va sinf',
    extra: [
      { k: 'school', label: 'Maktab', ph: '42-maktab' },
      { k: 'dressCode', label: 'Dress-kod', ph: 'Black tie' },
    ],
  },
}
