// Qoralama: matnlar localStorage'da, fayllar (suratlar, qo'shiq) IndexedDB'da.
// Shu sababli landingda yuklangan suratlar login → dashboard o'tishida yo'qolmaydi.
export const DRAFT_KEY = 'kelinglar:draft:v2'

function openDrafts() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('kelinglar-drafts', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('covers')
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result)
  })
}

function tx(mode, run) {
  return openDrafts().then(db => new Promise((resolve, reject) => {
    const transaction = db.transaction('covers', mode)
    const store = transaction.objectStore('covers')
    let result
    run(store, v => { result = v })
    transaction.oncomplete = () => { db.close(); resolve(result) }
    transaction.onabort = transaction.onerror = () => { db.close(); reject(transaction.error) }
  }))
}

export function readBlob(key) {
  return tx('readonly', (store, done) => { const r = store.get(key); r.onsuccess = () => done(r.result) })
}

export function writeBlob(key, file) {
  return tx('readwrite', store => { if (file) store.put(file, key); else store.delete(key) })
}

/** prefix bilan boshlanadigan va filter(key) true qaytargan yozuvlarni o'chiradi. */
export function deleteBlobs(prefix, filter = () => true) {
  return tx('readwrite', store => {
    const r = store.openCursor()
    r.onsuccess = () => {
      const c = r.result
      if (!c) return
      if (String(c.key).startsWith(prefix) && filter(String(c.key))) c.delete()
      c.continue()
    }
  })
}

// Eski API (moslik uchun)
export const readCover = readBlob
export const writeCover = writeBlob

/** Matnli qoralama. */
export function readDraft(key = DRAFT_KEY) {
  try {
    const d = JSON.parse(localStorage.getItem(key))
    return d && d.v === 2 ? d : null
  } catch { return null }
}

export function writeDraft(key, draft) {
  try { localStorage.setItem(key, JSON.stringify({ ...draft, v: 2, updatedAt: Date.now() })); return true } catch { return false }
}

export function clearDraft(key = DRAFT_KEY) {
  try { localStorage.removeItem(key) } catch { /* private mode */ }
  return deleteBlobs(`${key}|`).catch(() => {})
}

/** Landing/dashboard boshlang'ich tanlovi (shablon, tarif, musiqa) qoralamadan. */
export function readBuilderSelection(key = DRAFT_KEY) {
  const d = readDraft(key)
  return d ? { tpl: d.tpl, tariff: d.tariff, music: d.music } : {}
}
