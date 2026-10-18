import { useState } from 'react'
import DashboardIcon from './DashboardIcon.jsx'
import './settings.css'

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('profile')
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <section className="dp-page dp-settings-page">
      <div className="dp-settings-bento-grid">
        {/* Left Nav Tabs */}
        <div className="dp-bento-card dp-settings-nav-card">
          <div className="settings-user-brief">
            <div className="settings-avatar-ring">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=140&q=80"
                alt="Azizbek"
              />
            </div>
            <b>Azizbek Karimov</b>
            <small>Tadbirlar tashkilotchisi</small>
          </div>

          <nav className="settings-bento-nav" aria-label="Sozlamalar bo‘limlari">
            <button
              type="button"
              className={activeTab === 'profile' ? 'active' : ''}
              onClick={() => setActiveTab('profile')}
            >
              <DashboardIcon name="users" size={16} />
              <span>Shaxsiy profil</span>
            </button>
            <button
              type="button"
              className={activeTab === 'notifications' ? 'active' : ''}
              onClick={() => setActiveTab('notifications')}
            >
              <DashboardIcon name="bell" size={16} />
              <span>Bildirishnomalar</span>
            </button>
            <button
              type="button"
              className={activeTab === 'security' ? 'active' : ''}
              onClick={() => setActiveTab('security')}
            >
              <DashboardIcon name="shield" size={16} />
              <span>Xavfsizlik &amp; Parol</span>
            </button>
          </nav>
        </div>

        {/* Right Content Form */}
        <div className="dp-bento-card dp-settings-content-card">
          {activeTab === 'profile' && (
            <div className="settings-form-flow">
              <div className="dp-card-head">
                <div className="dp-card-head-title">
                  <h3>Shaxsiy ma’lumotlar</h3>
                  <small>Mehmonlar va taklifnomalarda ko‘rinadigan aloqa ma’lumotlari</small>
                </div>
              </div>

              <div className="form-fields-grid">
                <div className="form-group">
                  <label>Ism va familiya</label>
                  <input defaultValue="Azizbek Karimov" />
                </div>
                <div className="form-group">
                  <label>Telefon raqami</label>
                  <input type="tel" defaultValue="+998 90 123 45 67" />
                </div>
                <div className="form-group full">
                  <label>Email manzil</label>
                  <input type="email" defaultValue="azizbek@example.com" />
                </div>
                <div className="form-group full">
                  <label>Tadbir lokatsiyasi (shahar)</label>
                  <input defaultValue="Toshkent shahri" />
                </div>
              </div>

              <div className="settings-action-row">
                <button type="button" onClick={handleSave} className="dp-bento-btn-primary">
                  <span>{saved ? 'Muvaffaqiyatli saqlandi ✓' : 'O‘zgarishlarni saqlash'}</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="settings-form-flow">
              <div className="dp-card-head">
                <div className="dp-card-head-title">
                  <h3>Xabarnomalar parametrlari</h3>
                  <small>Sayt, email va SMS orqali keladigan bildirishnomalar</small>
                </div>
              </div>

              <div className="settings-toggles-list">
                <label className="toggle-row">
                  <div>
                    <b>Yangi tilaklar haqida email</b>
                    <small>Mehmon taklifnoma orqali ezgu tilak yozsa xabardor qilish</small>
                  </div>
                  <input type="checkbox" defaultChecked />
                </label>

                <label className="toggle-row">
                  <div>
                    <b>RSVP tasdiqlash bildirishnomalari</b>
                    <small>Mehmon kelishi yoki kelmasligi haqida darhol xabar</small>
                  </div>
                  <input type="checkbox" defaultChecked />
                </label>

                <label className="toggle-row">
                  <div>
                    <b>Haftalik umumiy analitika</b>
                    <small>Har dushanba kuni taklifnoma ko‘rishlar hisoboti</small>
                  </div>
                  <input type="checkbox" />
                </label>
              </div>

              <div className="settings-action-row">
                <button type="button" onClick={handleSave} className="dp-bento-btn-primary">
                  <span>{saved ? 'Saqlandi ✓' : 'Saqlash'}</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="settings-form-flow">
              <div className="dp-card-head">
                <div className="dp-card-head-title">
                  <h3>Xavfsizlik va parol</h3>
                  <small>Hisobingiz xavfsizligini ta’minlash uchun parolni yangilang</small>
                </div>
              </div>

              <div className="form-fields-grid">
                <div className="form-group full">
                  <label>Joriy parol</label>
                  <input type="password" placeholder="••••••••" />
                </div>
                <div className="form-group">
                  <label>Yangi parol</label>
                  <input type="password" placeholder="Yangi parol" />
                </div>
                <div className="form-group">
                  <label>Yangi parolni takrorlang</label>
                  <input type="password" placeholder="Qayta kiriting" />
                </div>
              </div>

              <div className="settings-action-row">
                <button type="button" onClick={handleSave} className="dp-bento-btn-primary">
                  <span>{saved ? 'Parol yangilandi ✓' : 'Parolni yangilash'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
