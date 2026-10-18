import { Link } from 'react-router-dom'
import DashboardIcon from './DashboardIcon.jsx'
import { useActiveInvitation } from '../../data/dashboardStore.js'
import './invitation-selector.css'

export default function InvitationSelector({ showCreateButton = true }) {
  const { invitations, activeSlug, activeInvitation, setActiveSlug } = useActiveInvitation()

  if (!activeInvitation) return null

  return (
    <div className="sneat-invitation-picker-card">
      <div className="inv-picker-left">
        <div className={`inv-picker-avatar-box ${activeInvitation.statusClass === 'success' ? 'brand' : 'warning'}`}>
          <DashboardIcon name="invite" size={22} />
        </div>
        <div className="inv-picker-main">
          <div className="inv-picker-badge-row">
            <span className="inv-picker-label">Tanlangan taklifnoma</span>
            <span className={`badge-status ${activeInvitation.statusClass === 'success' ? 'success' : 'warning'}`}>
              {activeInvitation.status}
            </span>
          </div>
          <h3 className="inv-picker-title">{activeInvitation.title}</h3>
          <div className="inv-picker-meta">
            <span>{activeInvitation.type}</span>
            <span className="dot-sep">•</span>
            <span>{activeInvitation.date}</span>
            <span className="dot-sep">•</span>
            <span>{activeInvitation.metrics?.totalGuests || 0} nafar mehmon</span>
          </div>
        </div>
      </div>

      <div className="inv-picker-right">
        <div className="inv-picker-select-group">
          <DashboardIcon name="filter" size={15} className="inv-picker-select-icon" />
          <select
            aria-label="Taklifnomani tanlang"
            value={activeSlug}
            onChange={e => setActiveSlug(e.target.value)}
            className="inv-picker-select"
          >
            {invitations.map(inv => (
              <option key={inv.slug} value={inv.slug}>
                {inv.title} ({inv.type})
              </option>
            ))}
          </select>
        </div>

        <div className="inv-picker-actions">
          <a
            href={`/i/${activeSlug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-sneat-outline sm"
            title="Taklifnomani jonli ko‘rish"
          >
            <DashboardIcon name="externallink" size={13} />
            <span>Ko‘rish</span>
          </a>
          <Link
            to={`/dashboard/invitations/${activeSlug}/edit`}
            className="btn-sneat-outline sm"
            title="Taklifnomani tahrirlash"
          >
            <DashboardIcon name="edit" size={13} />
            <span>Tahrirlash</span>
          </Link>
          {showCreateButton && (
            <Link
              to="/dashboard/create"
              className="btn-sneat-primary sm"
              title="Yangi taklifnoma yaratish"
            >
              <DashboardIcon name="plus" size={13} />
              <span>Yangi</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
