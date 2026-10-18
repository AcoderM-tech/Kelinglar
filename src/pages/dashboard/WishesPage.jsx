import { useState } from 'react'
import DashboardIcon from './DashboardIcon.jsx'
import InvitationSelector from './InvitationSelector.jsx'
import { useActiveInvitation } from '../../data/dashboardStore.js'
import './wishes.css'

export default function WishesPage() {
  const { activeInvitation, activeSlug } = useActiveInvitation()
  const [hidden, setHidden] = useState([])

  const wishes = activeInvitation.wishes || []

  const toggleHide = index => {
    setHidden(prev =>
      prev.includes(index) ? prev.filter(x => x !== index) : [...prev, index]
    )
  }

  return (
    <section className="dp-page dp-wishes-page">
      {/* 1. Taklifnomani tanlash (Dropdown Switcher) */}
      <InvitationSelector />

      {/* 2. Tilaklar kartalari */}
      {wishes.length === 0 ? (
        <div className="sneat-card text-center" style={{ padding: '60px 24px' }}>
          <div
            className="metric-avatar brand"
            style={{ margin: '0 auto 16px', width: 54, height: 54 }}
          >
            <DashboardIcon name="heart" size={26} />
          </div>
          <h3 style={{ margin: '0 0 8px', color: 'var(--ds-heading)' }}>
            Hozircha tilaklar bildirilmagan
          </h3>
          <p className="text-muted" style={{ maxWidth: 460, margin: '0 auto 20px', fontSize: '0.9375rem' }}>
            <b>“{activeInvitation.title}”</b> taklifnomasiga mehmonlar havola orqali kirib o‘z tilaklarini yozganlarida, barcha tilaklar shu sahifada to‘planadi.
          </p>
          <div className="d-flex justify-content-center gap-2">
            <a
              href={`/i/${activeSlug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-sneat-primary"
            >
              <DashboardIcon name="externallink" size={14} />
              <span>Taklifnomani ochish</span>
            </a>
          </div>
        </div>
      ) : (
        <div className="sneat-row row-wishes">
          {wishes.map((item, i) => {
            const isHidden = hidden.includes(i)
            return (
              <div
                className={`sneat-card card-wish ${isHidden ? 'is-hidden' : ''}`}
                key={item.id || item.name}
              >
                <div className="wish-top">
                  <div className="d-flex align-items-center gap-2">
                    <div className="sneat-avatar-circle">
                      <img src={item.avatar} alt={item.name} />
                    </div>
                    <div className="wish-author">
                      <b>{item.name}</b>
                      <small>{item.date} · {item.event || activeInvitation.title}</small>
                    </div>
                  </div>
                  <span className="metric-avatar brand sm">
                    <DashboardIcon name="heart" size={14} />
                  </span>
                </div>

                <blockquote className="wish-quote">“{item.text}”</blockquote>

                <div className="wish-footer">
                  <span className={`badge-status ${isHidden ? 'warning' : 'success'}`}>
                    {isHidden ? 'Yashirilgan' : 'Saytda ko‘rinmoqda'}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleHide(i)}
                    className="btn-sneat-outline sm"
                  >
                    {isHidden ? 'Ko‘rsatish' : 'Yashirish'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
