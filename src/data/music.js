// Musiqalar katalogi. Fayllar public/music/ ichida, litsenziyalar public/music/CREDITS.md da.
// CC BY 4.0 treklar (credit: true) ijro etiladigan sahifada muallif ko'rsatilishi SHART —
// InviteCredit komponenti buni avtomatik qiladi.
const CC_BY = 'Licensed under Creative Commons: By Attribution 4.0 License'

export const MUSIC = {
  'wedding-canon': { title: 'Canon in D Major', author: 'Kevin MacLeod (incompetech.com)', mood: "Klassik to'y", credit: true, sec: 150 },
  'engagement-nocturne': { title: 'Nocturne Op. 9 No. 2', author: 'F. Chopin · Aya Higuchi / Musopen', mood: 'Romantik fortepiano', sec: 150 },
  'nahor-spring': { title: 'Bahor (Vivaldi)', author: 'Modena Chamber Orchestra', mood: 'Tonggi bayram', sec: 150 },
  'girls-party': { title: 'Casa Bossa Nova', author: 'Kevin MacLeod (incompetech.com)', mood: 'Yengil bossa-nova', credit: true, sec: 150 },
  lullaby: { title: 'Allalar (Brahms)', author: 'Musiqiy quti', mood: 'Alla', sec: 105 },
  'royal-hornpipe': { title: 'Water Music: Alla Hornpipe', author: 'G. F. Handel', mood: 'Shohona', sec: 150 },
  'birthday-party': { title: 'Who Likes to Party', author: 'Kevin MacLeod (incompetech.com)', mood: 'Bayramona', credit: true, sec: 150 },
  'jubilee-waltz': { title: 'Devonshire Waltz Allegretto', author: 'Kevin MacLeod (incompetech.com)', mood: 'Vals', credit: true, sec: 150 },
  'iftar-steppes': { title: "O'rta Osiyo dashtlarida", author: 'A. Borodin · Musopen', mood: 'Sokin kechki', sec: 150 },
  'graduation-egmont': { title: 'Egmont uverturasi', author: 'L. van Beethoven · Musopen', mood: 'Tantanali', sec: 113 },
  'romantic-traumerei': { title: 'Träumerei', author: 'R. Schumann · Musopen', mood: 'Orzu', sec: 150 },
  'uplifting-morning': { title: 'Tong (Peer Gynt)', author: 'E. Grieg · Musopen', mood: 'Tong', sec: 150 },
}

/** Taklifnomadagi `music` maydonidan (katalog kaliti yoki to'g'ridan-to'g'ri yo'l) manba va kreditni oladi. */
export function musicOf(key) {
  if (!key) return { src: null, credit: null }
  if (key.startsWith('/') || key.startsWith('http') || key.startsWith('blob:')) return { src: key, credit: null }
  const m = MUSIC[key]
  if (!m) return { src: null, credit: null }
  return {
    src: `/music/${key}.mp3`,
    track: m,
    credit: m.credit ? `“${m.title}” ${m.author}. ${CC_BY}: creativecommons.org/licenses/by/4.0` : null,
  }
}
