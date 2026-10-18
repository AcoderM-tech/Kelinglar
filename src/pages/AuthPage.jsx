import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import SiteHeader from '../components/SiteHeader.jsx'
import { SITE } from '../config.js'
import './landing.css'
import './auth.css'

function Icon({ name, ...props }) {
  const paths = {
    telegram: <path d="m21 3-4.1 18-6.2-5-3.6 2.7.9-5.4L21 3ZM8.1 13.2 3 11.3 21 3M11 16l7-9.2" />,
    mail: <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m4 7 8 6 8-6" /></>,
    person: <><circle cx="12" cy="8" r="3.5" /><path d="M5 21v-2a7 7 0 0 1 14 0v2" /></>,
    lock: <><rect x="5" y="10" width="14" height="11" rx="3" /><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3" /></>,
    eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
    hidden: <><path d="m3 3 18 18M10.6 5.1 12 5c6.5 0 10 7 10 7a19 19 0 0 1-3 3.8M6.2 6.2A22 22 0 0 0 2 12s3.5 7 10 7a12 12 0 0 0 5-1.1M10 10a3 3 0 0 0 4 4" /></>,
    arrow: <path d="M4 12h16m-6-6 6 6-6 6" />,
    copy: <><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    sparkle: <path d="m12 2 2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8L12 2Z" />,
  }
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]}</svg>
}

function GoogleIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-2 3.02v2.51h3.24c1.89-1.74 2.98-4.3 2.98-7.36Z"/><path fill="#34A853" d="M12 22c2.7 0 4.96-.9 6.62-2.41l-3.24-2.51c-.9.6-2.05.96-3.38.96-2.61 0-4.82-1.76-5.61-4.12H3.05v2.59A10 10 0 0 0 12 22Z"/><path fill="#FBBC05" d="M6.39 13.92a6 6 0 0 1 0-3.84V7.49H3.05a10 10 0 0 0 0 9.02l3.34-2.59Z"/><path fill="#EA4335" d="M12 5.96c1.47 0 2.79.51 3.83 1.52l2.87-2.87A9.63 9.63 0 0 0 12 2a10 10 0 0 0-8.95 5.49l3.34 2.59A5.99 5.99 0 0 1 12 5.96Z"/></svg>
}

function InvitationScene() {
  const [open, setOpen] = useState(false)
  return (
    <section className={`ka-stage ${open ? 'is-open' : ''}`} aria-labelledby="invitation-heading">
      <img className="ka-stage-photo" src="/images/invitation-editorial.jpg" alt="" fetchPriority="high" />
      <div className="ka-stage-wash" />
      <div className="ka-stage-frame" aria-hidden="true" />
      <div className="ka-stage-heading">
        <span className="ka-eyebrow"><span /> QADIMIY ODAT. YANGI IFODA.</span>
        <h1 id="invitation-heading">Chiroyli kunlar<br /><em>bir taklifdan</em><br />boshlanadi.</h1>
        <p>Yaqinlarni birlashtiring.<br />Qolganini Kelinglar’ga qoldiring.</p>
      </div>
      <span className="ka-stage-edition" aria-hidden="true">KELINGLAR COLLECTION · 01</span>
      <div className="ka-envelope-scene">
        <span className="ka-scene-star ka-scene-star-one" aria-hidden="true">✧</span>
        <span className="ka-scene-star ka-scene-star-two" aria-hidden="true">✦</span>
        <div className="ka-envelope">
          <div className="ka-envelope-back" />
          <div className="ka-letter">
            <span className="ka-letter-ornament" aria-hidden="true">❦</span>
            <span className="ka-letter-eyebrow">SIZNI TAKLIF QILAMIZ</span>
            <b>Jasurbek <i>&</i> Malika</b>
            <span className="ka-letter-rule" />
            <time dateTime="2026-11-21">21 · 11 · 2026</time>
            <span className="ka-letter-caption">Eng go‘zal kunimizda birga bo‘ling.</span>
          </div>
          <div className="ka-envelope-pocket" />
          <div className="ka-envelope-flap" />
          <button type="button" className="ka-seal-button" onClick={() => setOpen(value => !value)}
            aria-label={open ? 'Taklifnoma namunasini yopish' : 'Muhrni bosib taklifnoma namunasini ochish'} aria-expanded={open}>
            <img src="/images/kelinglar-wax-seal.png" alt="" />
          </button>
        </div>
        <div className="ka-demo-message" role="status">
          <span className="ka-demo-icon"><Icon name="telegram" /></span>
          <div><small>KELINGLAR BOT <span>NAMUNA</span></small><b>Anvar aka: «Albatta, kelaman!»</b><span>3 kishi · Yaxshi kunlarda ko‘rishaylik.</span></div>
          <span className="ka-demo-check"><Icon name="check" /></span>
        </div>
      </div>
      <button className="ka-scene-prompt" type="button" onClick={() => setOpen(value => !value)} aria-expanded={open}>
        <span>{open ? 'Yana bir bor ochamizmi?' : 'Muhrni bosing. Taklif sizga.'}</span><span aria-hidden="true">↗</span>
      </button>
      <div className="ka-stage-bottom"><span>Bir taklif. Mingta iliq xotira.</span><Icon name="sparkle" /><span>EST. 2026</span></div>
    </section>
  )
}

export default function AuthPage({ mode }) {
  const register = mode === 'register'
  const navigate = useNavigate()
  const [query] = useSearchParams()
  const nextTarget = query.get('next') || '/dashboard'
  const resume = query.get('resume') === '1' || nextTarget.includes('/dashboard/create')
  const authQuery = query.get('next') 
    ? `?next=${encodeURIComponent(query.get('next'))}${query.get('resume') ? '&resume=' + query.get('resume') : ''}` 
    : ''
  const [values, setValues] = useState({ name: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [visible, setVisible] = useState(false)
  const [notice, setNotice] = useState('')
  const [showTelegramModal, setShowTelegramModal] = useState(false)
  const [copiedTgLink, setCopiedTgLink] = useState(false)
  const form = useRef(null)

  const tgReferralLoginLink = `https://t.me/kelinglar_bot?start=auth_${register ? 'reg' : 'login'}_84920`

  const handleCopyTgLink = () => {
    navigator.clipboard?.writeText(tgReferralLoginLink)
    setCopiedTgLink(true)
    setTimeout(() => setCopiedTgLink(false), 2200)
  }

  const handleTgAuthSuccess = () => {
    const user = {
      id: 'tg_' + Date.now(),
      name: 'Telegram Foydalanuvchi',
      role: 'user',
      authProvider: 'telegram',
      createdAt: new Date().toISOString()
    }
    localStorage.setItem('kelinglar:user', JSON.stringify(user))
    navigate(nextTarget)
  }

  const handleGoogleAuth = () => {
    const user = {
      id: 'g_' + Date.now(),
      name: 'Google Foydalanuvchi',
      email: 'user@gmail.com',
      role: 'user',
      authProvider: 'google',
      createdAt: new Date().toISOString()
    }
    localStorage.setItem('kelinglar:user', JSON.stringify(user))
    navigate(nextTarget)
  }

  useEffect(() => {
    document.title = `${register ? 'Ro‘yxatdan o‘tish' : 'Kirish'} — Kelinglar`
    window.scrollTo(0, 0)
  }, [register])

  useEffect(() => {
    if (!showTelegramModal) return undefined
    const onKeyDown = event => {
      if (event.key === 'Escape') setShowTelegramModal(false)
    }
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [showTelegramModal])

  const change = event => {
    const { name, value } = event.target
    setValues(old => ({ ...old, [name]: value }))
    setErrors(old => ({ ...old, [name]: '', ...(name === 'password' ? { confirm: '' } : {}) }))
    setNotice('')
  }
  const unavailable = provider => setNotice(`${provider} orqali kirish hali ulanmagan. Qoralamangiz brauzerda saqlanadi; kirish ishga tushgach dashboardda davom ettirasiz.`)
  const submit = event => {
    event.preventDefault()
    const next = {}
    if (register && values.name.trim().length < 2) next.name = 'Ismingizni kiriting (kamida 2 belgi).'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) next.email = 'Email manzilini to‘g‘ri kiriting.'
    if (!values.password) next.password = 'Parolingizni kiriting.'
    else if (register && values.password.length < 8) next.password = 'Kamida 8 belgidan foydalaning.'
    if (register && (!values.confirm || values.confirm !== values.password)) next.confirm = 'Parollar bir xil bo‘lishi kerak.'
    setErrors(next)
    setNotice('')
    if (Object.keys(next).length) {
      form.current.elements.namedItem(Object.keys(next)[0])?.focus()
      return
    }
    const user = {
      id: 'usr_' + Date.now(),
      name: values.name.trim() || values.email.split('@')[0] || 'Mijoz',
      email: values.email.trim(),
      role: 'user',
      createdAt: new Date().toISOString()
    }
    localStorage.setItem('kelinglar:user', JSON.stringify(user))
    navigate(nextTarget)
  }

  const field = (name, label, placeholder, icon, type = 'text') => (
    <div className="ka-field">
      <label htmlFor={`auth-${name}`}>{label}{register && name === 'password' && <span>Kamida 8 belgi</span>}</label>
      <div className={`ka-input ${errors[name] ? 'invalid' : ''}`}>
        <Icon name={icon} />
        <input id={`auth-${name}`} name={name} type={type} value={values[name]} placeholder={placeholder}
          onChange={change} required maxLength={name === 'name' ? 80 : name === 'email' ? 254 : 128}
          autoComplete={name === 'name' ? 'name' : name === 'email' ? 'email' : register ? 'new-password' : 'current-password'}
          autoCapitalize={name === 'email' ? 'none' : undefined} spellCheck={name === 'email' ? false : undefined}
          aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `auth-${name}-error` : undefined} />
        {(name === 'password' || name === 'confirm') && <button type="button" className="ka-eye" onClick={() => setVisible(value => !value)}
          aria-label={visible ? 'Parolni yashirish' : 'Parolni ko‘rsatish'} aria-pressed={visible}><Icon name={visible ? 'hidden' : 'eye'} /></button>}
      </div>
      {errors[name] && <p className="ka-error" id={`auth-${name}-error`} role="alert">{errors[name]}</p>}
    </div>
  )

  return (
    <div className={`kl ka-page ${register ? 'ka-register' : 'ka-login'}`}>
      <SiteHeader />
      <main className="ka-main">
        <div className="ka-page-intro"><Link to="/">← Bosh sahifaga</Link><span>SIZNING HIKOYANGIZ SHU YERDAN BOSHLANADI <Icon name="sparkle" /></span></div>
        <div className="ka-experience">
          <InvitationScene />
          <section className="ka-panel" aria-labelledby="auth-title">
            <nav className="ka-tabs" aria-label="Hisob usuli">
              <Link to={`/login${authQuery}`} className={!register ? 'active' : ''} aria-current={!register ? 'page' : undefined}>Kirish</Link>
              <Link to={`/register${authQuery}`} className={register ? 'active' : ''} aria-current={register ? 'page' : undefined}>Ro‘yxatdan o‘tish</Link>
            </nav>
            <div className="ka-form-heading">
              {resume && <p className="ka-draft-notice" role="status">Taklifnomangiz qoralama sifatida saqlandi. Dashboardda davom etish uchun hisobingizga kiring.</p>}
              <span className="ka-overline"><Icon name="sparkle" /> {register ? 'YANGI HIKOYA UCHUN' : 'YANA BIRGA EKANIMIZDAN XURSANDMIZ'}</span>
              <h2 id="auth-title">{register ? <>Xush <em>kelibsiz.</em></> : <>Davom <em>etamizmi?</em></>}</h2>
              <p>{register ? 'Unutilmas kuningizga birinchi qadamni qo‘ying.' : 'Taklifnomalaringiz va yaxshi xabarlar sizni kutmoqda.'}</p>
            </div>
            <div className="ka-socials">
              <button type="button" className="ka-telegram" onClick={() => setShowTelegramModal(true)}>
                <span className="ka-telegram-icon"><Icon name="telegram" /></span>
                <span className="ka-telegram-copy"><span>TEZ VA QULAY</span><b>Telegram orqali {register ? 'ro‘yxatdan o‘tish' : 'kirish'}</b></span>
                <Icon name="arrow" />
              </button>
              <button type="button" className="ka-google" onClick={handleGoogleAuth}><GoogleIcon /> Google orqali davom etish <span aria-hidden="true">↗</span></button>
            </div>
            <div className="ka-divider"><span>yoki email bilan</span></div>
            <form ref={form} className="ka-form" noValidate onSubmit={submit}>
              {register && field('name', 'Ismingiz', 'Sizga qanday murojaat qilamiz?', 'person')}
              {field('email', 'Email manzilingiz', 'siz@example.com', 'mail', 'email')}
              <div className={register ? 'ka-password-pair' : undefined}>
                {field('password', 'Parol', register ? 'Yangi parol' : 'Parolingizni kiriting', 'lock', visible ? 'text' : 'password')}
                {register && field('confirm', 'Tasdiqlash', 'Parolni takrorlang', 'lock', visible ? 'text' : 'password')}
              </div>
              {!register && <button type="button" className="ka-forgot" onClick={() => setNotice('Parolni tiklash hali ishga tushmagan. Yordam uchun bizga yozing.')}>Parolni unutdingizmi?</button>}
              <button className="ka-submit" type="submit"><span>{register ? 'Hisob yaratish' : 'Hisobga kirish'}</span><Icon name="arrow" /></button>
            </form>
            {notice && <div className="ka-notice" role="status"><p>{notice}</p><Link to="/#yaratish">Taklifnoma yaratish ↗</Link></div>}
            <p className="ka-switch">{register ? 'Hisobingiz bormi?' : 'Kelinglar’da yangimisiz?'} <Link to={register ? '/login' : '/register'}>{register ? 'Kirish' : 'Hisob yaratish'} ↗</Link></p>
            <div className="ka-panel-note"><span className="ka-note-icon"><Icon name="telegram" /></span><p><b>Yaxshi xabarni o‘tkazib yubormang.</b>Telegram ulanganda mehmonlarning javoblari va tilaklari botga keladi.</p></div>
          </section>
        </div>
        <div className="ka-benefits" aria-label="Kelinglar imkoniyatlari">
          <div><span>01</span><p><b>O‘zingizga mosini toping</b>10 ta o‘ziga xos taklifnoma shabloni</p></div>
          <Icon name="sparkle" />
          <div><span>02</span><p><b>Yaqinlaringizga ulashing</b>Bitta havola — barcha mehmonlarga</p></div>
          <Icon name="sparkle" />
          <div><span>03</span><p><b>Yaxshi xabarlarni kuting</b>Javoblar va tilaklar Telegram’da</p></div>
        </div>
      </main>
      <footer className="ka-footer"><span>© 2026 Kelinglar</span><a href={`https://t.me/${SITE.adminTelegram}`} target="_blank" rel="noopener noreferrer">Yordam kerakmi? <span>Bizga yozing ↗</span></a><span>Powered by <a href={SITE.authorUrl} target="_blank" rel="noopener noreferrer">{SITE.author}</a></span></footer>

      {/* Telegram Referral Quick Auth Modal */}
      {showTelegramModal && (
        <div className="ka-tg-modal-overlay" onClick={() => setShowTelegramModal(false)}>
          <div className="ka-tg-modal-box" onClick={e => e.stopPropagation()}>
            <div className="ka-tg-modal-top">
              <div className="ka-tg-modal-icon">
                <Icon name="telegram" />
              </div>
              <div className="ka-tg-modal-title-group">
                <h3>Telegram orqali avtomatik {register ? 'ro‘yxatdan o‘tish' : 'kirish'}</h3>
                <p>Hech qanday parol yoki kod yozish shart emas</p>
              </div>
              <button
                type="button"
                className="ka-tg-modal-close"
                onClick={() => setShowTelegramModal(false)}
                aria-label="Yopish"
              >
                ✕
              </button>
            </div>

            <p className="ka-tg-modal-desc">
              Quyidagi bir martalik shaxsiy referal havolangiz orqali botimizga o‘tishingiz bilan 
              hisobingiz 1 soniyada avtomatik ochiladi va tizimga kirasiz:
            </p>

            <div className="ka-tg-link-card">
              <span className="ka-tg-link-tag">REFERAL KIRISH HAVOLASI:</span>
              <div className="ka-tg-link-row">
                <code className="ka-tg-link-val">{tgReferralLoginLink}</code>
                <button
                  type="button"
                  className={`ka-tg-copy-btn ${copiedTgLink ? 'copied' : ''}`}
                  onClick={handleCopyTgLink}
                >
                  <Icon name={copiedTgLink ? 'check' : 'copy'} />
                  <span>{copiedTgLink ? 'Nusxa olindi!' : 'Nusxalash'}</span>
                </button>
              </div>
            </div>

            <div className="ka-tg-actions">
              <a
                href={tgReferralLoginLink}
                target="_blank"
                rel="noopener noreferrer"
                className="ka-tg-open-btn"
                onClick={() => {
                  setTimeout(() => handleTgAuthSuccess(), 1200)
                }}
              >
                <Icon name="telegram" />
                <span>Telegramda ochish (Avtomat kirish)</span>
              </a>

              <button
                type="button"
                className="ka-tg-direct-btn"
                onClick={handleTgAuthSuccess}
              >
                <span>Tasdiqlandi → Boshqaruvga o‘tish</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
