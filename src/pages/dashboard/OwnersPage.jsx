import DashboardIcon from './DashboardIcon.jsx'
import './owners.css'

const owners = [
  {
    name: 'Azizbek Karimov',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80',
    role: 'Asosiy tashkilotchi',
    status: 'Siz (Asosiy)',
    badge: 'success',
  },
  {
    name: 'Malika Yusupova',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&q=80',
    role: 'Tahrirchi / Hamkor',
    status: 'Taklif yuborilgan',
    badge: 'warn',
  },
]

export default function OwnersPage() {
  return (
    <section className="dp-page dp-owners-page">
      <div className="sneat-card">
        <div className="sneat-card-header">
          <div>
            <h5 className="card-title">Biriktirilgan Hamkorlar</h5>
            <small className="card-subtitle">Jasurbek &amp; Malika — Nikoh to‘yi</small>
          </div>
          <div className="d-flex align-items-center gap-2">
            <span className="badge-pill active">2 ta faol hisob</span>
            <button className="btn-sneat-primary" type="button" disabled>
              <DashboardIcon name="plus" size={15} />
              <span>Hamkor qo‘shish</span>
            </button>
          </div>
        </div>

        <div className="sneat-table-responsive">
          <table className="sneat-table">
            <thead>
              <tr>
                <th>HAMKOR</th>
                <th>RUXSAT / VAZIFA</th>
                <th>HOLAT</th>
                <th>AMAL</th>
              </tr>
            </thead>
            <tbody>
              {owners.map(o => (
                <tr key={o.name}>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      <div className="sneat-avatar-circle">
                        <img src={o.avatar} alt={o.name} />
                      </div>
                      <b>{o.name}</b>
                    </div>
                  </td>
                  <td data-label="Vazifa">
                    <span className="text-muted">{o.role}</span>
                  </td>
                  <td data-label="Holat">
                    <span className={`badge-status ${o.badge}`}>{o.status}</span>
                  </td>
                  <td>
                    <button className="metric-dropdown-btn" title="Amallar">
                      <DashboardIcon name="more" size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="dist-callout-box mt-3">
          <DashboardIcon name="shield" size={16} />
          <span>Hamkorlar yangi mehmonlar qo‘shishi va javoblarni kuzatishi mumkin.</span>
        </div>
      </div>
    </section>
  )
}
