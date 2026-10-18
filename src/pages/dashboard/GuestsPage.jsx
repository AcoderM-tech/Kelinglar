import { useState } from 'react'
import DashboardIcon from './DashboardIcon.jsx'
import InvitationSelector from './InvitationSelector.jsx'
import { useActiveInvitation } from '../../data/dashboardStore.js'
import './guests.css'

export default function GuestsPage() {
  const { activeInvitation, activeSlug } = useActiveInvitation()
  const [filter, setFilter] = useState('Barchasi')
  const [search, setSearch] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [guestList, setGuestList] = useState(activeInvitation.guests || [])
  const [newGuest, setNewGuest] = useState({ name: '', phone: '', group: 'Qarindoshlar', pax: 2 })

  // Taklifnoma almashganda mehmonlar ro'yxatini yangilaymiz
  const [prevSlug, setPrevSlug] = useState(activeSlug)
  if (prevSlug !== activeSlug) {
    setPrevSlug(activeSlug)
    setGuestList(activeInvitation.guests || [])
    setFilter('Barchasi')
    setSearch('')
  }

  const metrics = activeInvitation.metrics || {
    totalGuests: guestList.length,
    confirmed: guestList.filter(g => g.status === 'Kelaman').length,
    waiting: guestList.filter(g => g.status === 'Javob kutilmoqda').length,
    declined: guestList.filter(g => g.status === 'Kela olmayman').length,
  }

  const visible = guestList.filter(row => {
    const matchesFilter =
      filter === 'Barchasi' ||
      (filter === 'Kelaman' && row.status === 'Kelaman') ||
      (filter === 'Kela olmayman' && row.status === 'Kela olmayman') ||
      (filter === 'Javob kutilmoqda' && row.status === 'Javob kutilmoqda')
    const matchesSearch =
      row.name.toLowerCase().includes(search.toLowerCase()) ||
      (row.group && row.group.toLowerCase().includes(search.toLowerCase())) ||
      (row.phone && row.phone.includes(search))
    return matchesFilter && matchesSearch
  })

  const handleAddGuest = e => {
    e.preventDefault()
    if (!newGuest.name.trim()) return
    const created = {
      id: Date.now(),
      name: newGuest.name.trim(),
      phone: newGuest.phone.trim() || '+998 90 000 00 00',
      group: newGuest.group,
      status: 'Javob kutilmoqda',
      badgeClass: 'warning',
      pax: Number(newGuest.pax) || 1,
      table: 'Kutilmoqda',
      time: 'Hozirgina',
      avatar: 'https://raw.githubusercontent.com/themeselection/sneat-bootstrap-html-admin-template-free/main/assets/img/avatars/1.png',
    }
    const updated = [created, ...guestList]
    setGuestList(updated)
    // LocalStorage-ga saqlaymiz
    try {
      const stored = JSON.parse(localStorage.getItem('kelinglar:custom-guests') || '{}')
      stored[activeSlug] = updated
      localStorage.setItem('kelinglar:custom-guests', JSON.stringify(stored))
    } catch { /* storage full */ }
    setNewGuest({ name: '', phone: '', group: 'Qarindoshlar', pax: 2 })
    setShowAddModal(false)
  }

  const handleDeleteGuest = id => {
    const updated = guestList.filter(g => g.id !== id)
    setGuestList(updated)
    try {
      const stored = JSON.parse(localStorage.getItem('kelinglar:custom-guests') || '{}')
      stored[activeSlug] = updated
      localStorage.setItem('kelinglar:custom-guests', JSON.stringify(stored))
    } catch { /* storage */ }
  }

  const handleExportCSV = () => {
    const headers = 'Ism,Telefon,Guruh,Status,Kishilar soni,Stol\n'
    const rows = guestList
      .map(g => `"${g.name}","${g.phone}","${g.group}","${g.status}","${g.pax}","${g.table}"`)
      .join('\n')
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `${activeSlug}-mehmonlar.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <section className="dp-page dp-guests-page">
      {/* 1. Taklifnomani tanlash (Dropdown Switcher) */}
      <InvitationSelector />

      {/* 2. Sneat 4 Metric Cards Row (Tanlangan taklifnomaga mos) */}
      <div className="sneat-row row-metrics-4">
        <div className="sneat-card card-metric-compact">
          <div className="metric-icon-box purple">
            <DashboardIcon name="users" size={20} />
          </div>
          <div className="metric-text-box">
            <span className="lbl">JAMI RO‘YXAT</span>
            <div className="d-flex align-items-baseline gap-2">
              <h4 className="val">{metrics.totalGuests}</h4>
              <span className="badge-light">100%</span>
            </div>
          </div>
        </div>

        <div className="sneat-card card-metric-compact">
          <div className="metric-icon-box success">
            <DashboardIcon name="usercheck" size={20} />
          </div>
          <div className="metric-text-box">
            <span className="lbl">TASDIQLANGAN</span>
            <div className="d-flex align-items-baseline gap-2">
              <h4 className="val">{metrics.confirmed}</h4>
              <span className="growth-badge positive">{metrics.confirmedGrowth || `${metrics.confirmedPercent || 0}%`}</span>
            </div>
          </div>
        </div>

        <div className="sneat-card card-metric-compact">
          <div className="metric-icon-box warning">
            <DashboardIcon name="clock" size={20} />
          </div>
          <div className="metric-text-box">
            <span className="lbl">KUTILMOQDA</span>
            <div className="d-flex align-items-baseline gap-2">
              <h4 className="val">{metrics.waiting}</h4>
              <span className="growth-badge gold">{metrics.waitingGrowth || `${metrics.waitingPercent || 0}%`}</span>
            </div>
          </div>
        </div>

        <div className="sneat-card card-metric-compact">
          <div className="metric-icon-box danger">
            <DashboardIcon name="userx" size={20} />
          </div>
          <div className="metric-text-box">
            <span className="lbl">KELA OLMAYDI</span>
            <div className="d-flex align-items-baseline gap-2">
              <h4 className="val">{metrics.declined}</h4>
              <span className="growth-badge danger">{metrics.declinedGrowth || `${metrics.declinedPercent || 0}%`}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Sneat Table Card */}
      <div className="sneat-card p-0">
        <div className="sneat-card-toolbar">
          <div className="sneat-pill-filter">
            {['Barchasi', 'Kelaman', 'Javob kutilmoqda', 'Kela olmayman'].map(item => (
              <button
                key={item}
                type="button"
                className={filter === item ? 'active' : ''}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="d-flex align-items-center gap-2">
            <div className="sneat-search-box">
              <DashboardIcon name="search" size={15} />
              <input
                aria-label="Mehmon qidirish"
                placeholder="Ism yoki guruh bo‘yicha..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <button
              className="btn-sneat-outline"
              type="button"
              onClick={handleExportCSV}
              title="Excel (CSV) formatda yuklab olish"
            >
              <DashboardIcon name="copy" size={14} />
              <span>Excel</span>
            </button>
            <button
              className="btn-sneat-primary"
              type="button"
              onClick={() => setShowAddModal(true)}
            >
              <DashboardIcon name="plus" size={14} />
              <span>Qo‘shish</span>
            </button>
          </div>
        </div>

        <div className="sneat-table-responsive">
          {visible.length === 0 ? (
            <div className="text-center py-5" style={{ padding: '48px 20px' }}>
              <div className="metric-avatar brand" style={{ margin: '0 auto 12px', width: 48, height: 48 }}>
                <DashboardIcon name="users" size={24} />
              </div>
              <h4 style={{ margin: '0 0 6px', color: 'var(--ds-heading)' }}>
                {search ? 'Qidiruv bo‘yicha mehmon topilmadi' : 'Hozircha mehmonlar yo‘q'}
              </h4>
              <p className="text-muted" style={{ margin: '0 0 16px', fontSize: '0.875rem' }}>
                {search
                  ? 'Qidiruv so‘zini o‘zgartirib ko‘ring yoki filtrni tozalang.'
                  : `"${activeInvitation.title}" taklifnomasi uchun birinchi mehmonni qo‘shing.`}
              </p>
              {!search && (
                <button
                  type="button"
                  className="btn-sneat-primary"
                  onClick={() => setShowAddModal(true)}
                >
                  <DashboardIcon name="plus" size={14} />
                  <span>Mehmon qo‘shish</span>
                </button>
              )}
            </div>
          ) : (
            <table className="sneat-table">
              <thead>
                <tr>
                  <th>MEHMON / ISMI</th>
                  <th>GURUH</th>
                  <th>JAVOB STATUSI</th>
                  <th>KISHILAR SONI</th>
                  <th>STOL</th>
                  <th>JAVOB VAQTI</th>
                  <th>AMAL</th>
                </tr>
              </thead>
              <tbody>
                {visible.map(row => (
                  <tr key={row.id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <div className="sneat-avatar-circle">
                          <img src={row.avatar} alt={row.name} />
                        </div>
                        <div className="guest-info">
                          <b>{row.name}</b>
                          <small>{row.phone}</small>
                        </div>
                      </div>
                    </td>
                    <td data-label="Guruh">
                      <span className="badge-light">{row.group}</span>
                    </td>
                    <td data-label="Javob">
                      <span className={`badge-status ${row.badgeClass || (row.status === 'Kelaman' ? 'success' : row.status === 'Kela olmayman' ? 'danger' : 'warning')}`}>
                        {row.status}
                      </span>
                    </td>
                    <td data-label="Kishilar">
                      <b>{row.pax > 0 ? `${row.pax} kishi` : '—'}</b>
                    </td>
                    <td data-label="Stol">
                      <span className="table-badge">{row.table || '—'}</span>
                    </td>
                    <td data-label="Vaqt">
                      <span className="text-muted">{row.time || '—'}</span>
                    </td>
                    <td data-label="Amal">
                      <button
                        type="button"
                        className="metric-dropdown-btn"
                        title="O‘chirish"
                        onClick={() => handleDeleteGuest(row.id)}
                      >
                        <DashboardIcon name="trash" size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Mehmon qo'shish modali */}
      {showAddModal && (
        <div
          className="modal-backdrop"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 100,
            display: 'grid',
            placeItems: 'center',
            padding: 16,
          }}
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="sneat-card"
            style={{ width: '100%', maxWidth: 440, padding: 24 }}
            onClick={e => e.stopPropagation()}
          >
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h4 style={{ margin: 0 }}>Yangi mehmon qo‘shish</h4>
              <button
                type="button"
                className="metric-dropdown-btn"
                onClick={() => setShowAddModal(false)}
                aria-label="Yopish"
              >
                ✕
              </button>
            </div>
            <p className="text-muted" style={{ fontSize: '0.8125rem', marginTop: -4, marginBottom: 16 }}>
              {activeInvitation.title} ro‘yxatiga yangi mehmon kiritish
            </p>
            <form onSubmit={handleAddGuest}>
              <div style={{ marginBottom: 14 }}>
                <label className="text-muted" style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: 6 }}>
                  MEHMONNING F.I.SH
                </label>
                <input
                  required
                  placeholder="Masalan: Sardor Rahimov"
                  value={newGuest.name}
                  onChange={e => setNewGuest({ ...newGuest, name: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: 'var(--ds-radius)',
                    border: '1px solid var(--ds-border)',
                  }}
                />
              </div>

              <div style={{ marginBottom: 14 }}>
                <label className="text-muted" style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: 6 }}>
                  TELEFON RAQAMI
                </label>
                <input
                  placeholder="+998 90 123 45 67"
                  value={newGuest.phone}
                  onChange={e => setNewGuest({ ...newGuest, phone: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: 'var(--ds-radius)',
                    border: '1px solid var(--ds-border)',
                  }}
                />
              </div>

              <div className="sneat-row" style={{ gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
                <div>
                  <label className="text-muted" style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: 6 }}>
                    GURUH
                  </label>
                  <select
                    value={newGuest.group}
                    onChange={e => setNewGuest({ ...newGuest, group: e.target.value })}
                    className="sneat-select"
                    style={{ width: '100%' }}
                  >
                    <option value="Qarindoshlar">Qarindoshlar</option>
                    <option value="Do‘stlar">Do‘stlar</option>
                    <option value="Hamkasblar">Hamkasblar</option>
                    <option value="Sinfdoshlar">Sinfdoshlar</option>
                    <option value="Qo‘shnilar">Qo‘shnilar</option>
                  </select>
                </div>
                <div>
                  <label className="text-muted" style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: 6 }}>
                    KISHILAR SONI
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={newGuest.pax}
                    onChange={e => setNewGuest({ ...newGuest, pax: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '7px 12px',
                      borderRadius: 'var(--ds-radius)',
                      border: '1px solid var(--ds-border)',
                    }}
                  />
                </div>
              </div>

              <div className="d-flex justify-content-between gap-2">
                <button
                  type="button"
                  className="btn-sneat-outline"
                  onClick={() => setShowAddModal(false)}
                >
                  Bekor qilish
                </button>
                <button type="submit" className="btn-sneat-primary">
                  Saqlash
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}
