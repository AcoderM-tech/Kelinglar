// Landing va dashboard konstruktorlari uchun YAGONA holat va mantiq.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DRAFT_KEY, readDraft, writeDraft, readBlob, writeBlob, clearDraft } from '../lib/builderDraft.js'
import { submitOrder } from '../lib/api.js'
import { totalPrice } from '../config.js'
import * as E from './engine.js'

const MB = 1024 * 1024
const emptyDraft = () => ({ values: { names: [] }, guests: [], guestGreeting: '' })

function useControlled(value, setValue, initial) {
  const [inner, setInner] = useState(initial)
  return setValue ? [value, setValue] : [inner, setInner]
}

/**
 * mode: 'landing' — premium bo'lsa login → dashboard to'lov qadamiga yo'naltiradi; bepul bo'lsa darhol yaratadi
 *       'dashboard' — premiumda chek bilan yuboradi
 */
export function useInvitationBuilder(o = {}) {
  const { mode = 'landing', draftKey = DRAFT_KEY, initial, startPath, editSlug, onDone, onStepChange } = o
  const navigate = useNavigate()

  const [draft, setDraft] = useState(() => {
    const d = readDraft(draftKey)
    return { ...emptyDraft(), ...(d || initial || {}), values: { names: [], ...((d || initial || {}).values || {}) } }
  })
  const [tpl, setTplRaw] = useControlled(o.tpl, o.setTpl, E.validTpl(draft.tpl))
  const [tariff, setTariff] = useControlled(o.tariff, o.setTariff, E.validTariff(draft.tariff))
  const [musicKey, setMusicKey] = useControlled(o.music, o.setMusic, E.isCatalogMusic(draft.music) ? draft.music : E.defaultMusic(draft.tpl))

  const rules = E.rulesOf(tariff)
  const ceremony = E.ceremonyOf(tpl)
  const demo = E.demoFor(tpl)
  const steps = useMemo(() => E.resolveSteps(tariff), [tariff])

  /* ---------------- qadam ---------------- */
  const [path, setPath] = useState(startPath || 'tarif')
  let index = steps.findIndex(s => s.path === path)
  if (index === -1) index = path === 'premium' ? steps.length - 1 : 0
  const step = steps[index]
  const go = useCallback(i => {
    const s = steps[Math.max(0, Math.min(steps.length - 1, i))]
    setPath(s.path)
    onStepChange?.(s)
  }, [steps, onStepChange])
  const goPath = useCallback(p => { const i = steps.findIndex(s => s.path === p); if (i !== -1) go(i) }, [steps, go])

  /* ---------------- qiymatlar ---------------- */
  const values = draft.values
  const [errors, setErrors] = useState({})
  const setValue = useCallback((key, v) => {
    setDraft(d => ({ ...d, values: { ...d.values, [key]: v } }))
    setErrors(e => (e[key] ? { ...e, [key]: '' } : e))
  }, [])
  const setName = useCallback((i, v) => {
    setDraft(d => { const n = [...(d.values.names || [])]; n[i] = v; return { ...d, values: { ...d.values, names: n } } })
    setErrors(e => ({ ...e, [i ? 'names1' : 'names']: '' }))
  }, [])

  useEffect(() => {
    const id = setTimeout(() => writeDraft(draftKey, { ...draft, tpl, tariff, music: musicKey }), 150)
    return () => clearTimeout(id)
  }, [draft, tpl, tariff, musicKey, draftKey])

  /* ---------------- musiqa (premium: o'z qo'shig'i — IndexedDB) ---------------- */
  const [notice, setNotice] = useState('')
  const [customMusic, setCustomMusic] = useState(null)
  const customRef = useRef(customMusic); customRef.current = customMusic
  const tariffRef = useRef(tariff); tariffRef.current = tariff
  const musicBlobKey = `${draftKey}|music`

  useEffect(() => {
    let alive = true
    readBlob(musicBlobKey).then(f => {
      if (alive && f && E.rulesOf(tariffRef.current).music === 'upload') setCustomMusic({ url: URL.createObjectURL(f), name: f.name || 'qo‘shiq', file: f })
    }, () => {})
    return () => { alive = false; if (customRef.current) URL.revokeObjectURL(customRef.current.url) }
  }, [musicBlobKey])

  const dropCustomMusic = useCallback(() => {
    writeBlob(musicBlobKey, null).catch(() => {})
    setCustomMusic(c => { if (c) URL.revokeObjectURL(c.url); return null })
  }, [musicBlobKey])

  const uploadMusic = useCallback(file => {
    if (!file || E.rulesOf(tariffRef.current).music !== 'upload') return
    if (!file.type.startsWith('audio/')) { setNotice('Faqat audio fayl (MP3, M4A) yuklanadi'); return }
    if (file.size > 20 * MB) { setNotice('Qo‘shiq 20 MB dan katta bo‘lmasin'); return }
    writeBlob(musicBlobKey, file).catch(() => {})
    setCustomMusic(c => { if (c) URL.revokeObjectURL(c.url); return { url: URL.createObjectURL(file), name: file.name, file } })
  }, [musicBlobKey])

  const pickMusic = useCallback(key => { setMusicKey(key); if (customRef.current) dropCustomMusic() }, [setMusicKey, dropCustomMusic])

  // tarif o'zgarsa — yangi tarifda ruxsat yo'q medialar (yuklangan qo'shiq) tozalanadi
  const prevTariff = useRef(tariff)
  useEffect(() => {
    if (prevTariff.current === tariff) return
    prevTariff.current = tariff
    if (E.rulesOf(tariff).music !== 'upload' && customRef.current) {
      dropCustomMusic()
      setNotice('Tarif o‘zgardi — yuklangan qo‘shiq tozalandi')
    }
  }, [tariff, dropCustomMusic])

  useEffect(() => {
    if (!notice) return
    const id = setTimeout(() => setNotice(''), 4200)
    return () => clearTimeout(id)
  }, [notice])

  const changeTariff = useCallback(id => setTariff(E.validTariff(id)), [setTariff])
  const selectTemplate = useCallback(k => {
    if (k === tpl) return
    if (!customRef.current && musicKey === E.defaultMusic(tpl)) setMusicKey(E.defaultMusic(k))
    setTplRaw(E.validTpl(k))
  }, [tpl, musicKey, setTplRaw, setMusicKey])

  /* ---------------- premium: shaxsiy havolalar ---------------- */
  const guests = draft.guests || []
  const setGuests = useCallback(list => setDraft(d => ({ ...d, guests: list })), [])
  const setGuestGreeting = useCallback(v => setDraft(d => ({ ...d, guestGreeting: v })), [])
  const total = totalPrice(tariff, rules.guests ? guests.length : 0)

  /* ---------------- chek ---------------- */
  const [receipt, setReceiptState] = useState(null)
  const setReceiptFile = useCallback(file => {
    if (!file) { setReceiptState(r => { if (r) URL.revokeObjectURL(r.url); return null }); return }
    if (!/^image\/|application\/pdf/.test(file.type)) { setNotice('Chek rasm yoki PDF bo‘lsin'); return }
    if (file.size > 10 * MB) { setNotice('Chek 10 MB dan katta bo‘lmasin'); return }
    setReceiptState(r => { if (r) URL.revokeObjectURL(r.url); return { url: URL.createObjectURL(file), name: file.name, file, pdf: file.type === 'application/pdf' } })
    setErrors(e => ({ ...e, receipt: '' }))
  }, [])

  const previewHref = useMemo(() => E.previewUrl(tpl, values, { tariff, musicKey, customMusic: !!customMusic }), [tpl, values, tariff, musicKey, customMusic])

  /* ---------------- yuborish ---------------- */
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)

  const submit = useCallback(async () => {
    const { errors: e, path: bad } = E.validate({ tpl, values, tariff, mode, receipt })
    setErrors(e)
    if (bad) { goPath(bad); return false }

    // Premium landingda: to'lov faqat kabinetda — qoralama saqlanadi, login → buyurtma qadami
    if (mode === 'landing' && rules.login) {
      writeDraft(draftKey, { ...draft, tpl, tariff, music: musicKey, checkout: true })
      const next = '/dashboard/create?checkout=1'
      let logged = false
      try { logged = !!localStorage.getItem('kelinglar:user') } catch { /* private */ }
      navigate(logged ? next : `/login?resume=1&next=${encodeURIComponent(next)}`)
      return true
    }

    // Bepul (istalgan joyda) va Premium (dashboard): backendga so'rov
    setSubmitting(true)
    try {
      const payload = E.buildOrderPayload({ tpl, tariff, values, musicKey, customMusic: !!customMusic, guests, guestGreeting: draft.guestGreeting, mode })
      const files = {}
      if (customMusic && rules.music === 'upload') files.music = customMusic.file
      if (receipt && rules.receipt) files.receipt = receipt.file
      const res = await submitOrder(payload, files, { slug: editSlug })
      setResult(res)
      if (!editSlug) await clearDraft(draftKey)
      onDone?.(res)
      return true
    } catch (err) {
      setErrors({ submit: err?.message || 'Yuborib bo‘lmadi. Internetni tekshirib, qayta urinib ko‘ring.' })
      return false
    } finally {
      setSubmitting(false)
    }
  }, [tpl, values, tariff, mode, receipt, goPath, rules, draftKey, draft, musicKey, navigate, customMusic, guests, editSlug, onDone])

  const reset = useCallback(() => {
    setResult(null)
    setDraft(emptyDraft())
    setPath('tarif')
  }, [])

  return {
    mode, rules, ceremony, demo, steps, step, index, go, goPath,
    tpl, selectTemplate, tariff, changeTariff, total,
    values, setValue, setName, errors,
    musicKey, pickMusic, customMusic, uploadMusic, dropCustomMusic,
    guests, setGuests, guestGreeting: draft.guestGreeting, setGuestGreeting,
    receipt, setReceiptFile, previewHref,
    notice, setNotice, submit, submitting, result, reset,
  }
}
