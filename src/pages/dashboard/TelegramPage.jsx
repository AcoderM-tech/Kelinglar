import { useState, useEffect } from 'react'
import DashboardIcon from './DashboardIcon.jsx'
import './telegram.css'

const STORAGE_KEY = 'kelinglar:telegram-account'

const DEFAULT_ACCOUNT = {
  connected: true,
  username: '@azizbek_karimov',
  fullName: 'Azizbek Karimov',
  chatId: '98412048',
  chatType: 'private', // 'private' | 'group'
  groupName: 'Jasurbek & Malika To‘yi (Guruh)',
  connectedAt: '15-oktabr, 2026 (10:42)',
}

export default function TelegramPage() {
  const [account, setAccount] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved ? JSON.parse(saved) : DEFAULT_ACCOUNT
    } catch {
      return DEFAULT_ACCOUNT
    }
  })

  const [copiedLink, setCopiedLink] = useState(false)
  const [testing, setTesting] = useState(false)
  const [sampleSent, setSampleSent] = useState(false)
  const [switchModal, setSwitchModal] = useState(false)

  // Notification toggles
  const [toggles, setToggles] = useState({
    rsvp: true,
    wishes: true,
    opened: false,
    daily: true,
  })

  const referralLink = 'https://t.me/kelinglar_bot?start=ref_az_84920'
  const switchReferralLink = 'https://t.me/kelinglar_bot?start=switch_az_99412'

  const saveAccount = (updated) => {
    setAccount(updated)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    } catch { /* storage fallback */ }
  }

  const handleCopyLink = (linkToCopy) => {
    navigator.clipboard?.writeText(linkToCopy)
    setCopiedLink(true)
    setTimeout(() => setCopiedLink(false), 2200)
  }

  const handleConnectSimulate = () => {
    setTesting(true)
    setTimeout(() => {
      setTesting(false)
      saveAccount({
        ...DEFAULT_ACCOUNT,
        connected: true,
        connectedAt: 'Hozirgina (Bugun)',
      })
    }, 1000)
  }

  const handleDisconnect = () => {
    if (window.confirm('Haqiqatan ham Telegram bot ulanishini uzmoqchimisiz?')) {
      saveAccount({
        ...account,
        connected: false,
      })
    }
  }

  const handleSendSample = () => {
    setSampleSent(true)
    setTimeout(() => setSampleSent(false), 2500)
  }

  const handleToggle = (key) => {
    setToggles(prev => ({ ...prev, [key]: !prev[key] }))
  }

  return (
    <section className="dp-page dp-telegram-page">
      {/* 3 Top Stat Cards Row */}
      <div className="tg-metrics-row">
        <div className="sneat-card tg-metric-card">
          <div className="tg-metric-icon info">
            <DashboardIcon name="telegram" size={20} />
          </div>
          <div className="tg-metric-info">
            <span className="tg-metric-label">Yetkazish tezligi</span>
            <div className="tg-metric-val">&lt; 1 soniya</div>
            <span className="tg-metric-sub">RSVP javoblari zudlik bilan</span>
          </div>
        </div>

        <div className="sneat-card tg-metric-card">
          <div className="tg-metric-icon brand">
            <DashboardIcon name="sparkles" size={20} />
          </div>
          <div className="tg-metric-info">
            <span className="tg-metric-label">Ulanish usuli</span>
            <div className="tg-metric-val">Referal havola</div>
            <span className="tg-metric-sub">Kodsiz, 1 bosishda avtomatik</span>
          </div>
        </div>

        <div className="sneat-card tg-metric-card">
          <div className="tg-metric-icon gold">
            <DashboardIcon name="shield" size={20} />
          </div>
          <div className="tg-metric-info">
            <span className="tg-metric-label">Holat</span>
            <div className="tg-metric-val">
              {account.connected ? 'Faol ulangan' : 'Ulanmagan'}
            </div>
            <span className="tg-metric-sub">
              {account.connected ? account.username : 'Havola orqali kuting'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Left 1.35fr, Right 1fr */}
      <div className="tg-main-grid">
        {/* Left Column: Connection OR Connected Management Card */}
        <div className="tg-left-col">
          {!account.connected ? (
            /* UNLINKED STATE: Automated Referral Link Onboarding */
            <div className="sneat-card tg-connect-card">
              <div className="sneat-card-header">
                <div className="tg-card-title-group">
                  <div className="tg-service-avatar">
                    <DashboardIcon name="telegram" size={24} />
                  </div>
                  <div>
                    <h3 className="card-title">Telegram botingizni ulang</h3>
                    <span className="card-subtitle">
                      Referal havola orqali botga o‘tsangiz, hisobingiz avtomatik birikadi
                    </span>
                  </div>
                </div>
                <span className="tg-badge-status warn">Ulanmagan</span>
              </div>

              <div className="tg-intro-text">
                💡 <b>Hech qanday kod yozish shart emas!</b> Maxsus referal havolangiz orqali botga o‘tishingiz bilan 
                tizim profilingizni avtomatik taniydi va taklifnomangizga biriktiradi.
              </div>

              {/* 3 Step Timeline */}
              <div className="tg-steps-container">
                <div className="tg-step-item">
                  <div className="tg-step-badge">1</div>
                  <div className="tg-step-content">
                    <b>Referal havolani bosing</b>
                    <p>Telegram ilovasida rasmiy botimiz ochilishi uchun quyidagi havolaga kiring.</p>
                  </div>
                </div>

                <div className="tg-step-item">
                  <div className="tg-step-badge">2</div>
                  <div className="tg-step-content">
                    <b>Botda /start tugmasini bosing</b>
                    <p>Referal token avtomatik uzatiladi va bot hisobingizni tasdiqlaydi.</p>
                  </div>
                </div>

                <div className="tg-step-item highlight">
                  <div className="tg-step-badge">3</div>
                  <div className="tg-step-content">
                    <b>Avtomat birikish</b>
                    <p>Hisobingiz muvaffaqiyatli ulanib, mehmonlar javoblari telefoningizga kela boshlaydi.</p>
                    
                    {/* Referral Link Box */}
                    <div className="tg-code-box">
                      <div className="tg-code-inner">
                        <span className="tg-code-label">SHAXSIY REFERAL HAVOLANGIZ:</span>
                        <span className="tg-link-text">{referralLink}</span>
                      </div>
                      <button
                        type="button"
                        className={`tg-copy-btn ${copiedLink ? 'copied' : ''}`}
                        onClick={() => handleCopyLink(referralLink)}
                      >
                        <DashboardIcon name={copiedLink ? 'check' : 'copy'} size={15} />
                        <span>{copiedLink ? 'Nusxa olindi!' : 'Havoladan nusxa olish'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Bar */}
              <div className="tg-actions-footer">
                <div className="tg-btns-group">
                  <a
                    href={referralLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-sneat-primary tg-open-btn"
                  >
                    <DashboardIcon name="telegram" size={16} />
                    <span>Telegramda ochish (Avtomat ulanish)</span>
                    <DashboardIcon name="externallink" size={14} />
                  </a>

                  <button
                    type="button"
                    className="btn-sneat-outline"
                    onClick={handleConnectSimulate}
                    disabled={testing}
                  >
                    <DashboardIcon name={testing ? 'clock' : 'check'} size={15} />
                    <span>{testing ? 'Ulanmoqda...' : 'Ulanishni faollashtirish'}</span>
                  </button>
                </div>

                <div className="tg-footer-note">
                  <DashboardIcon name="shield" size={14} />
                  <span>Kodsiz, bir martalik xavfsiz OAuth referal token</span>
                </div>
              </div>
            </div>
          ) : (
            /* CONNECTED STATE: Account Details + Edit + Switch Account + Disconnect */
            <div className="sneat-card tg-connected-manage-card">
              <div className="sneat-card-header">
                <div className="tg-card-title-group">
                  <div className="tg-service-avatar success-pulse">
                    <DashboardIcon name="telegram" size={24} />
                  </div>
                  <div>
                    <h3 className="card-title">Ulangan Telegram Hisobi</h3>
                    <span className="card-subtitle">
                      Mehmonlar javoblari va yangiliklar ushbu hisobga yuborilmoqda
                    </span>
                  </div>
                </div>
                <span className="tg-badge-status success">
                  <span className="tg-dot" /> Faol ulangan
                </span>
              </div>

              {/* Connected User Profile Box */}
              <div className="tg-account-profile-box">
                <div className="tg-profile-main">
                  <div className="tg-avatar-wrap">
                    <img
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80"
                      alt={account.fullName}
                      className="tg-user-avatar"
                    />
                    <span className="tg-verified-badge" title="Tasdiqlangan Telegram">
                      <DashboardIcon name="check" size={12} />
                    </span>
                  </div>
                  <div className="tg-profile-meta">
                    <div className="d-flex align-items-center gap-2">
                      <h4 className="tg-user-name">{account.fullName}</h4>
                      <span className="tg-username-pill">{account.username}</span>
                    </div>
                    <span className="tg-chat-target">
                      {account.chatType === 'private' ? (
                        <>👤 Shaxsiy Telegram chati</>
                      ) : (
                        <>👥 Guruh chati: <b>{account.groupName}</b></>
                      )}
                    </span>
                  </div>
                </div>

                <div className="tg-account-specs-grid">
                  <div className="spec-item">
                    <span className="spec-label">Telegram Chat ID</span>
                    <strong className="spec-val">{account.chatId}</strong>
                  </div>
                  <div className="spec-item">
                    <span className="spec-label">Ulanish usuli</span>
                    <strong className="spec-val">Referal avtomat</strong>
                  </div>
                  <div className="spec-item">
                    <span className="spec-label">Ulangan sana</span>
                    <strong className="spec-val">{account.connectedAt}</strong>
                  </div>
                  <div className="spec-item">
                    <span className="spec-label">Holat</span>
                    <strong className="spec-val text-success">Zudlik bilan xabar olish</strong>
                  </div>
                </div>
              </div>

              {/* Action Buttons: Switch Account, Edit, Disconnect */}
              <div className="tg-manage-actions-row">
                <div className="tg-manage-btns">
                  <button
                    type="button"
                    className="btn-sneat-primary tg-switch-btn"
                    onClick={() => setSwitchModal(true)}
                  >
                    <DashboardIcon name="refresh" size={15} />
                    <span>Boshqa Telegram hisobiga almashtirish</span>
                  </button>

                  <button
                    type="button"
                    className="btn-sneat-outline text-danger"
                    onClick={handleDisconnect}
                  >
                    <DashboardIcon name="trash" size={15} />
                    <span>Ulanishni uzish</span>
                  </button>
                </div>

                <div className="tg-sync-info">
                  <DashboardIcon name="check" size={14} />
                  <span>Xabarlar uzluksiz sinxronizatsiya qilinmoqda</span>
                </div>
              </div>
            </div>
          )}

          {/* Switch Account Modal */}
          {switchModal && (
            <div className="tg-modal-overlay" onClick={() => setSwitchModal(false)}>
              <div className="sneat-card tg-modal-content" onClick={e => e.stopPropagation()}>
                <div className="sneat-card-header">
                  <div>
                    <h4 className="card-title">Boshqa Telegram hisobiga almashtirish</h4>
                    <span className="card-subtitle">Yangi Telegram hisobingizdan botga ulaning</span>
                  </div>
                  <button
                    type="button"
                    className="tg-modal-close"
                    onClick={() => setSwitchModal(false)}
                  >
                    ✕
                  </button>
                </div>

                <p className="tg-modal-desc">
                  Quyidagi yangi referal havolani nusxalang yoki to‘g‘ridan-to‘g‘ri boshqa 
                  Telegram hisobingiz (yoki turmush o‘rtog‘ingizning telefoni) orqali oching. 
                  Bot yangi hisobni avtomatik biriktiradi:
                </p>

                <div className="tg-code-box">
                  <div className="tg-code-inner">
                    <span className="tg-code-label">YANGI HISOB UCHUN REFERAL HAVOLA:</span>
                    <span className="tg-link-text">{switchReferralLink}</span>
                  </div>
                  <button
                    type="button"
                    className={`tg-copy-btn ${copiedLink ? 'copied' : ''}`}
                    onClick={() => handleCopyLink(switchReferralLink)}
                  >
                    <DashboardIcon name={copiedLink ? 'check' : 'copy'} size={15} />
                    <span>{copiedLink ? 'Nusxa olindi!' : 'Nusxalash'}</span>
                  </button>
                </div>

                <div className="d-flex align-items-center gap-2 mt-4 justify-content-end">
                  <button
                    type="button"
                    className="btn-sneat-outline"
                    onClick={() => setSwitchModal(false)}
                  >
                    Yopish
                  </button>
                  <a
                    href={switchReferralLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-sneat-primary"
                    onClick={() => {
                      saveAccount({
                        ...account,
                        username: '@yangi_telegram_foydalanuvchi',
                        fullName: 'Yangi Foydalanuvchi',
                        connectedAt: 'Hozirgina almashtirildi',
                      })
                      setSwitchModal(false)
                    }}
                  >
                    <DashboardIcon name="telegram" size={15} />
                    <span>Telegramda yangi hisob bilan ochish</span>
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Notification Rules & Live Preview */}
        <div className="tg-right-col">
          {/* Rules Card */}
          <div className="sneat-card tg-rules-card">
            <div className="sneat-card-header">
              <div>
                <h3 className="card-title">Xabarnomalar qoidalari</h3>
                <span className="card-subtitle">Qaysi hodisalarda xabar olishni tanlang</span>
              </div>
            </div>

            <div className="tg-switch-list">
              <label className="tg-switch-item">
                <div className="tg-switch-info">
                  <b>Mehmon javob berganida (RSVP)</b>
                  <span>Kelaman yoki kela olmayman deb belgilanganda</span>
                </div>
                <div className="tg-switch-control">
                  <input
                    type="checkbox"
                    checked={toggles.rsvp}
                    onChange={() => handleToggle('rsvp')}
                  />
                  <span className="tg-slider" />
                </div>
              </label>

              <label className="tg-switch-item">
                <div className="tg-switch-info">
                  <b>Yangi tilak qoldirilganda</b>
                  <span>Tilaklar daftariga yangi tabrik yozilganda</span>
                </div>
                <div className="tg-switch-control">
                  <input
                    type="checkbox"
                    checked={toggles.wishes}
                    onChange={() => handleToggle('wishes')}
                  />
                  <span className="tg-slider" />
                </div>
              </label>

              <label className="tg-switch-item">
                <div className="tg-switch-info">
                  <b>Taklifnoma ko‘rilganda</b>
                  <span>Mehmon havolani ochgan paytda</span>
                </div>
                <div className="tg-switch-control">
                  <input
                    type="checkbox"
                    checked={toggles.opened}
                    onChange={() => handleToggle('opened')}
                  />
                  <span className="tg-slider" />
                </div>
              </label>

              <label className="tg-switch-item">
                <div className="tg-switch-info">
                  <b>Kunlik umumiy xulosa</b>
                  <span>Har oqshom soat 21:00 da o‘sha kungi hisobot</span>
                </div>
                <div className="tg-switch-control">
                  <input
                    type="checkbox"
                    checked={toggles.daily}
                    onChange={() => handleToggle('daily')}
                  />
                  <span className="tg-slider" />
                </div>
              </label>
            </div>
          </div>

          {/* Telegram Preview Mockup Card */}
          <div className="sneat-card tg-preview-card">
            <div className="sneat-card-header">
              <div>
                <h3 className="card-title">Telegramda qanday ko‘rinadi?</h3>
                <span className="card-subtitle">Bot yuboradigan xabar namunasi</span>
              </div>
              <button
                type="button"
                className="tg-sample-btn"
                onClick={handleSendSample}
              >
                {sampleSent ? 'Yuborildi! ✓' : 'Sinab ko‘rish'}
              </button>
            </div>

            <div className="tg-mockup-wrapper">
              <div className="tg-mockup-chat">
                <div className="tg-mockup-bot-header">
                  <div className="tg-bot-mini-avatar">
                    <DashboardIcon name="telegram" size={14} />
                  </div>
                  <div className="tg-bot-name-wrap">
                    <span className="tg-bot-title">Kelinglar Bot</span>
                    <span className="tg-bot-tag">bot</span>
                  </div>
                </div>

                <div className="tg-mockup-bubble">
                  <div className="tg-bubble-head">
                    <span className="tg-bubble-icon">🔔</span>
                    <b>Yangi RSVP javobi!</b>
                  </div>
                  <div className="tg-bubble-content">
                    <div className="tg-bubble-row">
                      <span className="lbl">Mehmon:</span>
                      <strong className="val">Anvar Karimov (+2 kishi)</strong>
                    </div>
                    <div className="tg-bubble-row">
                      <span className="lbl">Holati:</span>
                      <strong className="val status-ok">✅ Kelaman (Jami 3 kishi)</strong>
                    </div>
                    <div className="tg-bubble-row">
                      <span className="lbl">Stol raqami:</span>
                      <strong className="val">№ 4-stol (Qarindoshlar)</strong>
                    </div>
                    <div className="tg-bubble-wish">
                      💬 <em>«Baxtli bo‘linglar! To‘yingiz juda fayzli va go‘zal o‘tsin!»</em>
                    </div>
                  </div>
                  <div className="tg-bubble-meta">
                    <time>10:42</time>
                    <span className="tg-checks">✓✓</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
