import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import Brand from '../../components/Brand.jsx'
import DashboardIcon from './DashboardIcon.jsx'
import { useActiveInvitation } from '../../data/dashboardStore.js'
import '../landing.css'
import './dashboard-theme.css'
import './dashboard-shell.css'
import './dashboard-common.css'

const pageTitles = {
  '/dashboard': 'Umumiy ko‘rinish',
  '/dashboard/invitations': 'Taklifnomalar',
  '/dashboard/create': 'Yangi taklifnoma yaratish',
  '/dashboard/guests': 'Mehmonlar CRM',
  '/dashboard/wishes': 'Mehmonlar tilaklari',
  '/dashboard/statistics': 'Statistika va hisobotlar',
  '/dashboard/billing': 'Tariflar va to‘lovlar',
  '/dashboard/telegram': 'Telegram bildirishnomalar',
  '/dashboard/owners': 'Hamkor egalar',
  '/dashboard/settings': 'Tizim sozlamalari',
}

const mobilePageTitles = {
  '/dashboard/create': 'Yangi taklifnoma',
  '/dashboard/statistics': 'Statistika',
  '/dashboard/billing': 'Tarif va to‘lovlar',
  '/dashboard/telegram': 'Telegram',
  '/dashboard/settings': 'Sozlamalar',
}

export default function DashboardLayout() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { activeSlug, activeInvitation, invitations } = useActiveInvitation()

  const isEditing = /^\/dashboard\/invitations\/[^/]+\/edit$/.test(pathname)
  const title = isEditing ? 'Taklifnomani tahrirlash' : pageTitles[pathname] || 'Boshqaruv'
  const mobileTitle = isEditing ? 'Tahrirlash' : mobilePageTitles[pathname] || title
  const [collapsed, setCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navItems = [
    { to: '/dashboard/create', label: 'Yangi taklifnoma', icon: 'plus' },
    { to: '/dashboard', label: 'Umumiy ko‘rinish', icon: 'home', end: true },
    { to: '/dashboard/invitations', label: 'Taklifnomalar', icon: 'invite', count: String(invitations.length) },
    { to: '/dashboard/guests', label: 'Mehmonlar CRM', icon: 'users', count: String(activeInvitation.metrics?.totalGuests || activeInvitation.guests?.length || 0) },
    { to: '/dashboard/wishes', label: 'Tilaklar daftari', icon: 'heart', count: String(activeInvitation.wishes?.length || 0) },
    { to: '/dashboard/statistics', label: 'Analitika', icon: 'chart' },
    { to: '/dashboard/billing', label: 'Tarif & To‘lov', icon: 'card' },
    { to: '/dashboard/telegram', label: 'Telegram bot', icon: 'telegram' },
    { to: '/dashboard/owners', label: 'Hamkor egalar', icon: 'users' },
    { to: '/dashboard/settings', label: 'Sozlamalar', icon: 'settings' },
  ]

  useEffect(() => {
    setMobileMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!mobileMenuOpen) return undefined
    const closeOnEscape = event => {
      if (event.key === 'Escape') setMobileMenuOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [mobileMenuOpen])

  const toggleMenu = () => {
    if (window.matchMedia('(max-width: 1024px)').matches) {
      setMobileMenuOpen(open => !open)
    } else {
      setCollapsed(open => !open)
    }
  }

  return (
    <div className={`dashboard-shell ${collapsed ? 'sidebar-collapsed' : ''} ${mobileMenuOpen ? 'mobile-menu-open' : ''}`}>
      <button type="button" className="dashboard-menu-backdrop" aria-label="Menyuni yopish" onClick={() => setMobileMenuOpen(false)} />
      <aside className="dashboard-sidebar" id="dashboard-sidebar" aria-label="Dashboard menyusi">
        <div className="dashboard-brand-wrap">
          <Brand />
          <button type="button" className="mobile-menu-close" onClick={() => setMobileMenuOpen(false)} aria-label="Menyuni yopish">
            <span aria-hidden="true">×</span>
          </button>
          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={toggleMenu}
            title={collapsed ? 'Kengaytirish' : 'Yig‘ish'}
          >
            <DashboardIcon name={collapsed ? 'chevronright' : 'chevronleft'} size={16} />
          </button>
        </div>

        <nav className="dashboard-nav" aria-label="Asosiy menyu">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => (isActive ? 'active' : '')}
              title={collapsed ? item.label : undefined}
              onClick={() => setMobileMenuOpen(false)}
            >
              <DashboardIcon name={item.icon} size={18} />
              <span className="nav-label">{item.label}</span>
              {item.count && <span className="nav-badge">{item.count}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="dashboard-sidebar-bottom">
          <div className="sidebar-account-row">
            <div className="account-avatar-wrap">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80"
                alt="Azizbek K."
              />
            </div>
            <div className="account-details">
              <span className="account-name">Azizbek K.</span>
              <span className="account-plan">{activeInvitation.tariffName || 'Premium'} reja</span>
            </div>
            <button
              onClick={() => navigate('/login')}
              className="account-exit-btn"
              title="Chiqish"
              aria-label="Hisobdan chiqish"
            >
              <DashboardIcon name="logout" size={15} />
            </button>
          </div>
        </div>
      </aside>

      <div className="dashboard-workspace">
        <header className="dashboard-topbar">
          <div className="dashboard-topbar-left">
            <button
              type="button"
              className="topbar-toggle-sidebar-btn"
              onClick={toggleMenu}
              aria-label={mobileMenuOpen ? 'Menyuni yopish' : 'Menyuni ochish'}
              aria-controls="dashboard-sidebar"
              aria-expanded={mobileMenuOpen}
              title="Menyuni ochish/yig‘ish"
            >
              <DashboardIcon name="menu" size={20} />
            </button>
            <div className="dashboard-topbar-crumb">
              <span className="crumb-root">Kelinglar</span>
              <span className="crumb-sep">/</span>
              <span className="crumb-current crumb-current-full">{title}</span>
              <span className="crumb-current crumb-current-mobile">{mobileTitle}</span>
            </div>
          </div>

          <div className="dashboard-topbar-actions">
            <a
              href={`/i/${activeSlug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="topbar-preview-link"
              title={`“${activeInvitation.title}” taklifnomasini ochish`}
            >
              <span>Saytni ko‘rish</span>
              <DashboardIcon name="externallink" size={13} />
            </a>
            <button className="topbar-notify-btn" aria-label="Bildirishnomalar">
              <DashboardIcon name="bell" size={17} />
              <span className="notify-indicator" />
            </button>
          </div>
        </header>

        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
