import { Link } from 'react-router-dom'
import DashboardIcon from './DashboardIcon.jsx'
import InvitationSelector from './InvitationSelector.jsx'
import { useActiveInvitation } from '../../data/dashboardStore.js'
import './overview.css'

export default function DashboardOverview() {
  const { activeInvitation, activeSlug } = useActiveInvitation()

  const metrics = activeInvitation.metrics || {
    totalGuests: 86,
    confirmed: 34,
    confirmedPercent: 39,
    waiting: 44,
    waitingPercent: 51,
    declined: 8,
    declinedPercent: 10,
    views: 218,
  }

  const wishes = activeInvitation.wishes || []
  const guests = activeInvitation.guests || []
  const recentGuests = guests.slice(0, 3)

  return (
    <div className="sneat-overview" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* 0. Taklifnomani tanlash (Dropdown Switcher) */}
      <InvitationSelector />

      {/* ====================================================================
          ROW 1: SNEAT HERO (Congratulations Card with transparent character) + 2 STAT CARDS
          ==================================================================== */}
      <div className="sneat-row row-hero">
        {/* Sneat Congratulations Card */}
        <div className="sneat-card card-congrats">
          <div className="congrats-content">
            <h5 className="congrats-title">
              Tabriklaymiz, Azizbek! 🎉
            </h5>
            <p className="congrats-sub">
              Sizning <b>“{activeInvitation.title}”</b> {activeInvitation.type.toLowerCase()}ingizga <b>{activeInvitation.daysLeft || 30} kun</b> qoldi.
              Kelishini tasdiqlagan mehmonlar <b>{metrics.confirmedPercent || 0}%</b> ga yetdi.
            </p>
            <div className="congrats-actions">
              <Link to={`/i/${activeSlug}`} target="_blank" rel="noopener noreferrer" className="btn-sneat-primary">
                <span>Saytni ko‘rish</span>
                <DashboardIcon name="externallink" size={14} />
              </Link>
              <Link to="/dashboard/guests" className="btn-sneat-outline">
                <DashboardIcon name="users" size={14} />
                <span>Mehmonlar CRM</span>
              </Link>
            </div>
          </div>
          <div className="congrats-illustration">
            <img
              src="/images/character-working.png"
              alt="Azizbek - Ish jarayoni va boshqaruv"
            />
          </div>
        </div>

        {/* Sneat Stat Card 1: RSVP Mehmonlar */}
        <div className="sneat-card card-metric">
          <div className="metric-card-header">
            <span className="metric-avatar success">
              <DashboardIcon name="usercheck" size={20} />
            </span>
            <button className="metric-dropdown-btn" title="Amallar">
              <DashboardIcon name="more" size={16} />
            </button>
          </div>
          <span className="metric-label">Tasdiqlangan Mehmonlar</span>
          <div className="metric-main-val">
            <h4 className="metric-number">{metrics.confirmed} kishi</h4>
            <span className="growth-badge positive">
              <DashboardIcon name="arrow" size={12} className="rotate-up" />
              <span>+{metrics.confirmedPercent}%</span>
            </span>
          </div>
          <span className="metric-footer-note">{metrics.totalGuests} nafar umumiy ro‘yxatdan</span>
        </div>

        {/* Sneat Stat Card 2: Yangi Tilaklar */}
        <div className="sneat-card card-metric">
          <div className="metric-card-header">
            <span className="metric-avatar brand">
              <DashboardIcon name="heart" size={20} />
            </span>
            <button className="metric-dropdown-btn" title="Amallar">
              <DashboardIcon name="more" size={16} />
            </button>
          </div>
          <span className="metric-label">Ezgu Tilaklar Daftari</span>
          <div className="metric-main-val">
            <h4 className="metric-number">{String(wishes.length).padStart(2, '0')} ta</h4>
            <span className="growth-badge gold">
              <span>{wishes.length > 0 ? 'Faol' : 'Yangi'}</span>
            </span>
          </div>
          <span className="metric-footer-note">Mehmonlar kitobiga yozilgan</span>
        </div>
      </div>

      {/* ====================================================================
          ROW 2: TOTAL DETAILS (Clean module without split photo) + GUEST BREAKDOWN
          ==================================================================== */}
      <div className="sneat-row row-analytics">
        {/* Clean Event Overview Module */}
        <div className="sneat-card card-event-details">
          <div className="sneat-card-header">
            <div>
              <h5 className="card-title">{activeInvitation.title} — {activeInvitation.type}</h5>
              <small className="card-subtitle">Asosiy marosim parametrlari va holati</small>
            </div>
            <span className={`badge-pill ${activeInvitation.statusClass === 'success' ? 'active' : 'warn'}`}>
              {activeInvitation.status}
            </span>
          </div>

          <div className="event-metrics-grid">
            <div className="event-metric-box">
              <div className="event-box-icon purple">
                <DashboardIcon name="calendar" size={18} />
              </div>
              <div className="event-box-info">
                <span className="lbl">Sana va vaqt</span>
                <b>{activeInvitation.date}</b>
                <small>{activeInvitation.time || '18:00'}</small>
              </div>
            </div>

            <div className="event-metric-box">
              <div className="event-box-icon brand">
                <DashboardIcon name="mappin" size={18} />
              </div>
              <div className="event-box-info">
                <span className="lbl">To‘yxona manzili</span>
                <b>{activeInvitation.venue}</b>
                <small>Tadbir o‘tkaziladigan joy</small>
              </div>
            </div>

            <div className="event-metric-box">
              <div className="event-box-icon success">
                <DashboardIcon name="usercheck" size={18} />
              </div>
              <div className="event-box-info">
                <span className="lbl">Kelishi kutilmoqda</span>
                <b>{metrics.confirmed} nafar keladi</b>
                <small>{metrics.declined} nafar kela olmaydi</small>
              </div>
            </div>

            <div className="event-metric-box">
              <div className="event-box-icon gold">
                <DashboardIcon name="sparkles" size={18} />
              </div>
              <div className="event-box-info">
                <span className="lbl">Taklifnoma tarifi</span>
                <b>{activeInvitation.tariffName || 'Premium'} tarif</b>
                <small>To‘liq musiqali va RSVP</small>
              </div>
            </div>
          </div>

          <div className="event-footer-bar">
            <div className="event-progress-wrap">
              <div className="progress-labels">
                <span>To‘ldirilganlik ko‘rsatkichi</span>
                <b>{metrics.confirmedPercent}%</b>
              </div>
              <div className="progress-bar-track">
                <div className="progress-bar-fill" style={{ width: `${metrics.confirmedPercent}%` }} />
              </div>
            </div>
            <Link to="/dashboard/guests" className="btn-sneat-primary sm">
              <span>Boshqaruv CRM</span>
              <DashboardIcon name="arrow" size={13} />
            </Link>
          </div>
        </div>

        {/* RSVP Distribution */}
        <div className="sneat-card card-distribution">
          <div className="sneat-card-header">
            <div>
              <h5 className="card-title">Mehmonlar Oqimi</h5>
              <small className="card-subtitle">{metrics.totalGuests} nafar mehmondan javoblar</small>
            </div>
          </div>

          <div className="distribution-list">
            <div className="distribution-item">
              <div className="dist-head">
                <span className="dist-title">
                  <span className="dist-dot success" />
                  Albatta keladi
                </span>
                <span className="dist-val">{metrics.confirmed} ({metrics.confirmedPercent}%)</span>
              </div>
              <div className="dist-track">
                <div className="dist-fill success" style={{ width: `${metrics.confirmedPercent}%` }} />
              </div>
            </div>

            <div className="distribution-item">
              <div className="dist-head">
                <span className="dist-title">
                  <span className="dist-dot warn" />
                  Kutilmoqda (javobsiz)
                </span>
                <span className="dist-val">{metrics.waiting} ({metrics.waitingPercent}%)</span>
              </div>
              <div className="dist-track">
                <div className="dist-fill warn" style={{ width: `${metrics.waitingPercent}%` }} />
              </div>
            </div>

            <div className="distribution-item">
              <div className="dist-head">
                <span className="dist-title">
                  <span className="dist-dot danger" />
                  Kela olmaydi
                </span>
                <span className="dist-val">{metrics.declined} ({metrics.declinedPercent}%)</span>
              </div>
              <div className="dist-track">
                <div className="dist-fill danger" style={{ width: `${metrics.declinedPercent}%` }} />
              </div>
            </div>
          </div>

          <div className="dist-callout-box">
            <DashboardIcon name="trending" size={16} />
            <span>Taklifnoma havolasini {metrics.views} marta ochib ko‘rishgan.</span>
          </div>
        </div>
      </div>

      {/* ====================================================================
          ROW 3: RECENT CRM GUESTS TABLE + TELEGRAM BOT CARD
          ==================================================================== */}
      <div className="sneat-row row-tables">
        {/* Recent Guests CRM Feed */}
        <div className="sneat-card card-table-feed">
          <div className="sneat-card-header">
            <div>
              <h5 className="card-title">So‘nggi mehmonlar faolligi</h5>
              <small className="card-subtitle"><b>“{activeInvitation.title}”</b> bo‘yicha tushgan javoblar</small>
            </div>
            <Link to="/dashboard/guests" className="btn-sneat-link">
              <span>Barchasi</span>
              <DashboardIcon name="arrow" size={13} />
            </Link>
          </div>

          <div className="sneat-table-responsive">
            {recentGuests.length === 0 ? (
              <div className="text-center py-4 text-muted" style={{ padding: '24px 16px' }}>
                Ushbu taklifnomada hozircha mehmonlar mavjud emas.
              </div>
            ) : (
              <table className="sneat-table">
                <thead>
                  <tr>
                    <th>MEHMON</th>
                    <th>GURUH</th>
                    <th>STATUS</th>
                    <th>VAQTI</th>
                  </tr>
                </thead>
                <tbody>
                  {recentGuests.map(g => (
                    <tr key={g.id}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <div className="sneat-avatar-circle">
                            <img src={g.avatar} alt={g.name} />
                          </div>
                          <div className="guest-info">
                            <b>{g.name}</b>
                            <small>{g.phone}</small>
                          </div>
                        </div>
                      </td>
                      <td data-label="Guruh"><span className="badge-light">{g.group}</span></td>
                      <td data-label="Holat">
                        <span className={`badge-status ${g.badgeClass || (g.status === 'Kelaman' ? 'success' : g.status === 'Kela olmayman' ? 'danger' : 'warning')}`}>
                          {g.status} {g.pax > 0 ? `(${g.pax} kishi)` : ''}
                        </span>
                      </td>
                      <td data-label="Vaqti"><span className="text-muted">{g.time}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Telegram Connect Sneat Card */}
        <div className="sneat-card card-telegram-sync">
          <div className="tg-header-row">
            <div className="tg-icon-box">
              <DashboardIcon name="telegram" size={24} />
            </div>
            <span className="badge-status warn">Faollashtirish</span>
          </div>

          <div className="tg-content">
            <h5 className="card-title">Telegram Xabarnomalar</h5>
            <p className="card-subtitle-text">
              Mehmon <b>“{activeInvitation.title}”</b> taklifnomasini ochishi yoki javob berishi bilan Telegramingizga bir soniyada xabar keladi.
            </p>
          </div>

          <div className="tg-actions">
            <Link to="/dashboard/telegram" className="btn-sneat-primary w-100">
              <DashboardIcon name="telegram" size={16} />
              <span>Botni Ulash</span>
            </Link>
            <small className="tg-note">Ulangan: @kelinglar_bot · Bepul</small>
          </div>
        </div>
      </div>
    </div>
  )
}
