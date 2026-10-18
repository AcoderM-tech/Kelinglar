import { useState } from 'react'
import DashboardIcon from './DashboardIcon.jsx'
import InvitationSelector from './InvitationSelector.jsx'
import { useActiveInvitation } from '../../data/dashboardStore.js'
import './statistics.css'

export default function StatisticsPage() {
  const { activeInvitation } = useActiveInvitation()
  const [period, setPeriod] = useState('30')

  const metrics = activeInvitation.metrics || {
    views: 0,
    unique: 0,
    confirmed: 0,
    avgTime: '0:00',
    totalGuests: 0,
    waiting: 0,
    declined: 0,
    confirmedPercent: 0,
    waitingPercent: 0,
    declinedPercent: 0,
  }

  const bars = activeInvitation.bars || [
    { day: '1 okt', count: 10, height: 20 },
    { day: '5 okt', count: 25, height: 50 },
    { day: '10 okt', count: 40, height: 75 },
    { day: '15 okt', count: 60, height: 100 },
  ]

  const confirmedPct = metrics.confirmedPercent ?? Math.round((metrics.confirmed / (metrics.totalGuests || 1)) * 100)
  const waitingPct = metrics.waitingPercent ?? Math.round((metrics.waiting / (metrics.totalGuests || 1)) * 100)

  return (
    <section className="dp-page dp-statistics-page">
      {/* 1. Taklifnomani tanlash (Dropdown Switcher) */}
      <InvitationSelector />

      {/* 2. Sneat 4 Metric Cards */}
      <div className="sneat-row row-metrics-4">
        <div className="sneat-card card-metric-compact">
          <div className="metric-icon-box purple">
            <DashboardIcon name="trending" size={20} />
          </div>
          <div className="metric-text-box">
            <span className="lbl">JAMI KO‘RISHLAR</span>
            <div className="d-flex align-items-baseline gap-2">
              <h4 className="val">{metrics.views}</h4>
              <span className="growth-badge positive">{metrics.viewsGrowth || '↑ 15%'}</span>
            </div>
          </div>
        </div>

        <div className="sneat-card card-metric-compact">
          <div className="metric-icon-box success">
            <DashboardIcon name="phone" size={20} />
          </div>
          <div className="metric-text-box">
            <span className="lbl">NOYOB MEHMONLAR</span>
            <div className="d-flex align-items-baseline gap-2">
              <h4 className="val">{metrics.unique}</h4>
              <span className="growth-badge positive">{metrics.uniqueGrowth || '↑ 12%'}</span>
            </div>
          </div>
        </div>

        <div className="sneat-card card-metric-compact">
          <div className="metric-icon-box warning">
            <DashboardIcon name="usercheck" size={20} />
          </div>
          <div className="metric-text-box">
            <span className="lbl">TASDIQLANGAN</span>
            <div className="d-flex align-items-baseline gap-2">
              <h4 className="val">{metrics.confirmed}</h4>
              <span className="growth-badge gold">{confirmedPct}%</span>
            </div>
          </div>
        </div>

        <div className="sneat-card card-metric-compact">
          <div className="metric-icon-box danger">
            <DashboardIcon name="clock" size={20} />
          </div>
          <div className="metric-text-box">
            <span className="lbl">O‘RTACHA VAQT</span>
            <div className="d-flex align-items-baseline gap-2">
              <h4 className="val">{metrics.avgTime || '1:30'}</h4>
              <span className="badge-light">daq.</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Grid 1: Bar Chart & Radial RSVP Breakdown */}
      <div className="sneat-row row-analytics">
        {/* Sneat Bar Chart Card */}
        <div className="sneat-card card-chart-box">
          <div className="sneat-card-header">
            <div>
              <h5 className="card-title">Kunlik ko‘rishlar dinamikasi</h5>
              <small className="card-subtitle">
                <b>“{activeInvitation.title}”</b> taklifnoma havolasining ochilish faolligi
              </small>
            </div>
            <select
              aria-label="Vaqt oralig‘ini tanlang"
              value={period}
              onChange={e => setPeriod(e.target.value)}
              className="sneat-select"
            >
              <option value="30">Oxirgi 30 kun</option>
              <option value="7">Oxirgi 7 kun</option>
              <option value="all">Barcha davr</option>
            </select>
          </div>

          <div className="sneat-chart-container">
            <div className="sneat-chart-bars">
              {bars.map((item, i) => (
                <div className="chart-bar-col" key={i}>
                  <span className="chart-bar-count">{item.count}</span>
                  <div className="chart-cylinder">
                    <div className="chart-fill" style={{ height: `${item.height}%` }} />
                  </div>
                  <span className="chart-label">{item.day}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sneat Radial / Donut Breakdown Card */}
        <div className="sneat-card card-radial-box">
          <div className="sneat-card-header">
            <div>
              <h5 className="card-title">Mehmonlar Nisbati (RSVP)</h5>
              <small className="card-subtitle">{metrics.totalGuests} nafar umumiy mehmondan</small>
            </div>
          </div>

          {/* Sneat Donut Chart Visualization */}
          <div className="sneat-donut-wrap">
            <div className="donut-circle-container">
              <svg viewBox="0 0 36 36" className="circular-chart">
                <path
                  className="circle-bg"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="circle-fill-confirmed"
                  strokeDasharray={`${confirmedPct}, 100`}
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="circle-fill-waiting"
                  strokeDasharray={`${waitingPct}, 100`}
                  strokeDashoffset={`-${confirmedPct}`}
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="donut-center-info">
                <b>{confirmedPct}%</b>
                <small>Tasdiqlangan</small>
              </div>
            </div>

            <div className="donut-legend-list">
              <div className="legend-row">
                <span className="legend-dot success" />
                <span className="legend-name">Keladi</span>
                <b>{metrics.confirmed} kishi ({confirmedPct}%)</b>
              </div>
              <div className="legend-row">
                <span className="legend-dot warning" />
                <span className="legend-name">Kutilmoqda</span>
                <b>{metrics.waiting} kishi ({waitingPct}%)</b>
              </div>
              <div className="legend-row">
                <span className="legend-dot danger" />
                <span className="legend-name">Kelolmaydi</span>
                <b>{metrics.declined} kishi ({metrics.declinedPercent || 0}%)</b>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Grid 2: Device & Traffic Breakdown Row */}
      <div className="sneat-row row-analytics">
        <div className="sneat-card">
          <div className="sneat-card-header">
            <div>
              <h5 className="card-title">Qurilmalar bo‘yicha kirish</h5>
              <small className="card-subtitle">Mehmonlar qaysi qurilmadan ochishgan</small>
            </div>
            <span className="badge-status success">100% Mobile Ready</span>
          </div>

          <div className="device-progress-grid">
            <div className="device-box">
              <div className="d-flex justify-content-between mb-1">
                <span className="d-flex align-items-center gap-2">
                  <DashboardIcon name="phone" size={16} />
                  <b>iOS (iPhone)</b>
                </span>
                <b>62%</b>
              </div>
              <div className="progress-bar-track">
                <div className="progress-bar-fill" style={{ width: '62%' }} />
              </div>
            </div>

            <div className="device-box">
              <div className="d-flex justify-content-between mb-1">
                <span className="d-flex align-items-center gap-2">
                  <DashboardIcon name="phone" size={16} />
                  <b>Android</b>
                </span>
                <b>31%</b>
              </div>
              <div className="progress-bar-track">
                <div className="progress-bar-fill gold" style={{ width: '31%' }} />
              </div>
            </div>

            <div className="device-box">
              <div className="d-flex justify-content-between mb-1">
                <span className="d-flex align-items-center gap-2">
                  <DashboardIcon name="home" size={16} />
                  <b>Kompyuter / Desktop</b>
                </span>
                <b>7%</b>
              </div>
              <div className="progress-bar-track">
                <div className="progress-bar-fill purple" style={{ width: '7%' }} />
              </div>
            </div>
          </div>
        </div>

        <div className="sneat-card">
          <div className="sneat-card-header">
            <div>
              <h5 className="card-title">Eng faol soatlar</h5>
              <small className="card-subtitle">Taklifnoma ochilgan qizg‘in vaqtlar</small>
            </div>
          </div>

          <div className="hours-activity-list">
            <div className="hour-activity-row">
              <span className="time-lbl">18:00 - 21:00</span>
              <div className="progress-bar-track flex-1 mx-2">
                <div className="progress-bar-fill" style={{ width: '78%' }} />
              </div>
              <b className="pct">78%</b>
            </div>
            <div className="hour-activity-row">
              <span className="time-lbl">12:00 - 15:00</span>
              <div className="progress-bar-track flex-1 mx-2">
                <div className="progress-bar-fill gold" style={{ width: '45%' }} />
              </div>
              <b className="pct">45%</b>
            </div>
            <div className="hour-activity-row">
              <span className="time-lbl">09:00 - 12:00</span>
              <div className="progress-bar-track flex-1 mx-2">
                <div className="progress-bar-fill purple" style={{ width: '24%' }} />
              </div>
              <b className="pct">24%</b>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
