import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import DashboardIcon from './DashboardIcon.jsx'
import { useActiveInvitation } from '../../data/dashboardStore.js'
import './invitations.css'

export default function InvitationsPage() {
  const navigate = useNavigate()
  const { invitations, activeSlug, setActiveSlug } = useActiveInvitation()
  const [filter, setFilter] = useState('all')

  const visible = invitations.filter(r => {
    if (filter === 'sent') return r.statusClass === 'success'
    if (filter === 'draft') return r.statusClass === 'warning'
    return true
  })

  const sentCount = invitations.filter(r => r.statusClass === 'success').length
  const draftCount = invitations.filter(r => r.statusClass === 'warning').length

  const handleSelectAndManage = slug => {
    setActiveSlug(slug)
    navigate('/dashboard/guests')
  }

  return (
    <section className="dp-page dp-invitations-page">
      <div className="sneat-card p-0">
        <div className="inv-filter-bar">
          <div className="inv-tabs">
            <button
              type="button"
              className={filter === 'all' ? 'active' : ''}
              onClick={() => setFilter('all')}
            >
              Barchasi <span>{invitations.length}</span>
            </button>
            <button
              type="button"
              className={filter === 'sent' ? 'active' : ''}
              onClick={() => setFilter('sent')}
            >
              Faol / Yuborilgan <span>{sentCount}</span>
            </button>
            <button
              type="button"
              className={filter === 'draft' ? 'active' : ''}
              onClick={() => setFilter('draft')}
            >
              Qoralamalar <span>{draftCount}</span>
            </button>
          </div>
          <Link className="btn-sneat-primary" to="/dashboard/create">
            <DashboardIcon name="plus" size={15} />
            <span>Yangi taklifnoma</span>
          </Link>
        </div>

        <div className="sneat-table-responsive">
          <table className="sneat-table">
            <thead>
              <tr>
                <th>TAKLIFNOMA / MAROSIM</th>
                <th>SANA &amp; JOY</th>
                <th>STATUS</th>
                <th>MEHMONLAR (RSVP)</th>
                <th>AMALLAR</th>
              </tr>
            </thead>
            <tbody>
              {visible.map(row => {
                const isSelected = row.slug === activeSlug
                const replies = row.metrics?.confirmed ?? row.replies ?? 0
                const guests = row.metrics?.totalGuests ?? row.guests ?? 0
                const percent = row.metrics?.confirmedPercent ?? row.percent ?? (guests ? Math.round((replies / guests) * 100) : 0)

                return (
                  <tr
                    key={row.slug}
                    style={isSelected ? { backgroundColor: 'rgba(121, 26, 46, 0.03)' } : undefined}
                  >
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <div className={`inv-avatar-box ${isSelected ? 'brand' : ''}`}>
                          <DashboardIcon name="invite" size={20} />
                        </div>
                        <div className="inv-meta">
                          <div className="d-flex align-items-center gap-2">
                            <b>{row.title}</b>
                            {isSelected && (
                              <span className="badge-light" style={{ color: 'var(--ds-brand)', fontWeight: 700, fontSize: '0.6875rem' }}>
                                ✓ Faol
                              </span>
                            )}
                          </div>
                          <small>{row.type}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="inv-loc">
                        <b>{row.date}</b>
                        <small>{row.venue}</small>
                      </div>
                    </td>
                    <td>
                      <span className={`badge-status ${row.statusClass}`}>
                        {row.status}
                      </span>
                    </td>
                    <td>
                      <div className="inv-rsvp-progress">
                        <div className="d-flex justify-content-between mb-1">
                          <b>{replies} / {guests || '—'}</b>
                          <small>{percent}%</small>
                        </div>
                        <div className="progress-bar-track">
                          <div className="progress-bar-fill" style={{ width: `${percent}%` }} />
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleSelectAndManage(row.slug)}
                          className={`btn-sneat-${isSelected ? 'primary' : 'outline'} sm`}
                          title="Ushbu taklifnomani faollashtirish va boshqaruv bo‘limlariga o‘tish"
                        >
                          <DashboardIcon name="users" size={13} />
                          <span>{isSelected ? 'Boshqaruvda' : 'Tanlash'}</span>
                        </button>
                        <Link
                          to={`/i/${row.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-sneat-outline sm"
                          title="Jonli ko‘rish"
                        >
                          <DashboardIcon name="externallink" size={13} />
                        </Link>
                        <Link
                          to={`/dashboard/invitations/${row.slug}/edit`}
                          className="btn-sneat-outline sm"
                          title="Tahrirlash"
                        >
                          <DashboardIcon name="edit" size={13} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
