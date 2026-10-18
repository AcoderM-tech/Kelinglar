// Barcha sanalar Toshkent vaqtida (UTC+5) yoziladi: "2026-11-21T18:00".
const OFFSET_HOURS = 5

export const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr']
export const WEEKDAYS = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba']

function parts(local) {
  const [d, t = '00:00'] = local.split('T')
  const [y, m, day] = d.split('-').map(Number)
  const [h, min] = t.split(':').map(Number)
  return { y, m, day, h, min }
}

/** Toshkent vaqtidagi satrdan haqiqiy vaqt nuqtasi (Date). */
export function toInstant(local) {
  const { y, m, day, h, min } = parts(local)
  return new Date(Date.UTC(y, m - 1, day, h - OFFSET_HOURS, min))
}

const SEASONS = {
  12: 'Qish', 1: 'Qish', 2: 'Qish',
  3: 'Bahor', 4: 'Bahor', 5: 'Bahor',
  6: 'Yoz', 7: 'Yoz', 8: 'Yoz',
  9: 'Kuz', 10: 'Kuz', 11: 'Kuz',
}

export function formatDate(local) {
  const { y, m, day, h, min } = parts(local)
  const weekday = WEEKDAYS[new Date(Date.UTC(y, m - 1, day)).getUTCDay()]
  return {
    day,
    dd: String(day).padStart(2, '0'),
    mm: String(m).padStart(2, '0'),
    month: MONTHS[m - 1],
    season: SEASONS[m] || 'Kuz',
    year: y,
    weekday,
    time: `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`,
    full: `${day}-${MONTHS[m - 1]}, ${y}`,
  }
}

function stamp(date) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
}

function eventText(inv) {
  const title = `${inv.names.join(' va ')} — ${inv.eventLabel}`
  const place = [inv.venue.name, inv.venue.address].filter(Boolean).join(', ')
  return { title, place }
}

export function googleCalendarUrl(inv) {
  const start = toInstant(inv.datetime)
  const end = new Date(start.getTime() + (inv.durationHours || 4) * 3600 * 1000)
  const { title, place } = eventText(inv)
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${stamp(start)}/${stamp(end)}`,
    details: inv.hosts ? `Mezbonlar: ${inv.hosts}` : '',
    location: place,
    ctz: 'Asia/Tashkent',
  })
  return `https://calendar.google.com/calendar/render?${q}`
}

export function downloadIcs(inv) {
  const start = toInstant(inv.datetime)
  const end = new Date(start.getTime() + (inv.durationHours || 4) * 3600 * 1000)
  const { title, place } = eventText(inv)
  const esc = s => String(s).replace(/[,;\\]/g, m => '\\' + m).replace(/\n/g, '\\n')
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kelinglar//UZ', 'BEGIN:VEVENT',
    `UID:${inv.slug}@kelinglar`, `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`,
    `SUMMARY:${esc(title)}`, `LOCATION:${esc(place)}`,
    'BEGIN:VALARM', 'TRIGGER:-PT3H', 'ACTION:DISPLAY', `DESCRIPTION:${esc(title)}`, 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n')
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: `${inv.slug}.ics` })
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function mapLinks(venue) {
  const { lat, lng, name, address } = venue
  const q = lat && lng ? `${lat},${lng}` : encodeURIComponent([name, address].join(', '))
  return {
    google: `https://www.google.com/maps/search/?api=1&query=${q}`,
    yandex: lat && lng ? `https://yandex.uz/maps/?pt=${lng},${lat}&z=16&l=map` : `https://yandex.uz/maps/?text=${q}`,
  }
}
