import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PRICES, GUEST_LINK_PRICE, FREE_DAYS } from '../../config.js'
import DashboardIcon from './DashboardIcon.jsx'
import './billing.css'

function readInvitations() {
  try {
    const list = JSON.parse(localStorage.getItem('kelinglar:my-invitations')) || []
    if (list.length > 0) return list
    // If empty, return sample demo history
    return [
      {
        id: 'inv-demo-1',
        names: ['Jasurbek', 'Malika'],
        tariff: 'premium',
        price: 59900,
        eventLabel: 'Nikoh to‘yi',
        datetime: '2026-11-21T18:00',
        status: 'active',
        createdAt: '2026-10-15T12:00:00.000Z',
      },
    ]
  } catch {
    return []
  }
}

export default function BillingPage() {
  const [invitations] = useState(readInvitations)
  const [selectedPlanId, setSelectedPlanId] = useState('premium')

  // eski yozuvlardagi 'standart' ham Premium sifatida ko'rsatiladi
  const planOf = inv => PRICES.find(x => x.id === inv.tariff) || PRICES.find(x => x.id === 'premium')
  const sumOf = inv => (inv.tariff === 'bepul' ? 0 : inv.price ?? planOf(inv).price)
  const totalSpent = invitations.reduce((acc, inv) => acc + sumOf(inv), 0)

  const activeCount = invitations.filter(inv => inv.status === 'active').length
  const pendingCount = invitations.filter(inv => inv.status === 'pending').length

  return (
    <section className="dp-page dp-billing-page">
      {/* 1. Header Banner */}
      <div className="dp-page-header">
        <div>
          <h2>Tariflar va To‘lovlar</h2>
          <p className="text-muted">Tarif rejalari imkoniyatlari va hisobingizdagi to‘lovlar statistikasi</p>
        </div>
      </div>

      {/* 2. Stat Metric Cards */}
      <div className="dp-billing-stats-grid">
        <div className="sneat-card dp-stat-card">
          <div className="dp-stat-icon brand">
            <DashboardIcon name="wallet" size={22} />
          </div>
          <div className="dp-stat-info">
            <span className="dp-stat-label">Jami sarflangan</span>
            <h3 className="dp-stat-val">{totalSpent.toLocaleString('uz-UZ')} so‘m</h3>
            <small className="text-muted">{invitations.length} ta buyurtma bo‘yicha</small>
          </div>
        </div>

        <div className="sneat-card dp-stat-card">
          <div className="dp-stat-icon success">
            <DashboardIcon name="check" size={22} />
          </div>
          <div className="dp-stat-info">
            <span className="dp-stat-label">Faol taklifnomalar</span>
            <h3 className="dp-stat-val">{activeCount} ta</h3>
            <small className="text-muted">Cheklovlarsiz ishlamoqda</small>
          </div>
        </div>

        <div className="sneat-card dp-stat-card">
          <div className="dp-stat-icon warning">
            <DashboardIcon name="clock" size={22} />
          </div>
          <div className="dp-stat-info">
            <span className="dp-stat-label">Kutilayotgan to‘lovlar</span>
            <h3 className="dp-stat-val">{pendingCount} ta</h3>
            <small className="text-muted">Moderator tekshiruvida</small>
          </div>
        </div>
      </div>

      {/* 3. Ikki tarif */}
      <div className="dp-section-head mt-4">
        <h4>Tarif rejalarining imkoniyatlari</h4>
        <small className="text-muted">Har bir tadbiringiz ko‘lami uchun eng ma’qul tarifni tanlang</small>
      </div>

      <div className="billing-plans-bento" role="radiogroup" aria-label="Taklifnoma tarifi">
        {PRICES.map(p => {
          const isSelected = selectedPlanId === p.id
          return (
            <div
              key={p.id}
              className={`sneat-card dp-plan-card ${isSelected ? 'selected' : ''}`}
              onClick={() => setSelectedPlanId(p.id)}
            >
              <div className="plan-card-top">
                <div className="plan-title-row">
                  <span className="plan-name-badge">{p.name}</span>
                  {isSelected && (
                    <span className="plan-check-pill">
                      <DashboardIcon name="check" size={12} />
                      Tanlangan
                    </span>
                  )}
                </div>
                <div className="plan-price-row">
                  <strong>{p.price ? p.price.toLocaleString('uz-UZ') : '0'}</strong>
                  <span className="currency">so‘m</span>
                </div>
                <p className="plan-tagline">{p.tagline}</p>
                {p.id === 'premium' && <p className="plan-tagline">+ har mehmonga shaxsiy havola {GUEST_LINK_PRICE.toLocaleString('uz-UZ')} so‘mdan (ixtiyoriy)</p>}
                {p.id === 'bepul' && <p className="plan-tagline">{FREE_DAYS} kun ochiq · ro‘yxatdan o‘tmasdan</p>}
              </div>

              <div className="plan-features-list">
                {p.features.map(f => (
                  <div className="plan-feature-row" key={f}>
                    <span className="feature-check">
                      <DashboardIcon name="check" size={13} />
                    </span>
                    <span>{f}</span>
                  </div>
                ))}
              </div>

              <Link
                to="/dashboard/create"
                className={`plan-select-btn text-center text-decoration-none ${isSelected ? 'active' : ''}`}
              >
                Yangi yaratishda qo‘llash →
              </Link>
            </div>
          )
        })}
      </div>

      {/* 4. Payments History & Statistics Table */}
      <div className="sneat-card dp-billing-history-card mt-4">
        <div className="dp-card-head">
          <div className="dp-card-head-title">
            <h3>To‘lovlar statistikasi va tarixi</h3>
            <small>Barcha yaratilgan taklifnomalar va to‘lov holatlari</small>
          </div>
          <span className="dp-metric-badge brand">
            <DashboardIcon name="card" size={20} />
          </span>
        </div>

        <div className="table-responsive mt-3">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Taklifnoma nomi</th>
                <th>Tarif</th>
                <th>Sana</th>
                <th>Summa</th>
                <th>Holati</th>
              </tr>
            </thead>
            <tbody>
              {invitations.length > 0 ? (
                invitations.map(inv => {
                  const p = planOf(inv)
                  const title = Array.isArray(inv.names) ? inv.names.filter(Boolean).join(' & ') : (inv.names || 'Taklifnoma')
                  const isFree = inv.tariff === 'bepul'
                  const isPending = inv.status === 'pending'
                  return (
                    <tr key={inv.id}>
                      <td>
                        <strong>{title}</strong>
                        <div className="text-muted small">{inv.eventLabel || 'Marosim'}</div>
                      </td>
                      <td data-label="Tarif">
                        <span className={`badge ${p.id === 'premium' ? 'bg-label-warning' : 'bg-label-secondary'}`}>
                          {p.name}
                        </span>
                      </td>
                      <td data-label="Sana" className="text-muted small">
                        {inv.createdAt ? new Date(inv.createdAt).toLocaleDateString('uz-UZ') : '15.10.2026'}
                      </td>
                      <td data-label="Summa">
                        <b>{`${sumOf(inv).toLocaleString('uz-UZ')} so‘m`}</b>
                        {inv.guests?.length > 0 && <div className="text-muted small">{inv.guests.length} ta shaxsiy havola</div>}
                      </td>
                      <td data-label="Holat">
                        {isFree ? (
                          <span className="badge bg-label-info">Bepul (Namuna)</span>
                        ) : isPending ? (
                          <span className="badge bg-label-warning">Tekshirilmoqda ⏳</span>
                        ) : (
                          <span className="badge bg-label-success">Tasdiqlangan ✓</span>
                        )}
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan="5" className="text-center py-4 text-muted">
                    Hozircha hech qanday to‘lovlar tarixi mavjud emas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
