import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Brand from './Brand.jsx'

export default function SiteHeader() {
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const header = useRef(null)
  const home = pathname === '/'
  const section = id => home ? `#${id}` : `/#${id}`

  useEffect(() => { setMenuOpen(false) }, [pathname])
  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = event => { if (event.key === 'Escape') setMenuOpen(false) }
    const onPointerDown = event => { if (!header.current?.contains(event.target)) setMenuOpen(false) }
    const desktop = window.matchMedia('(min-width: 1000px)')
    const onResize = () => { if (desktop.matches) setMenuOpen(false) }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    desktop.addEventListener('change', onResize)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
      desktop.removeEventListener('change', onResize)
    }
  }, [menuOpen])

  return (
    <header className="kl-nav" ref={header}>
      <Brand />
      <nav aria-label="Asosiy menyu">
        <a href={section('shablonlar')}>Shablonlar</a>
        <a href={section('funksiyalar')}>Imkoniyatlar</a>
        <a href={section('kuylar')}>Kuylar</a>
        <a href={section('narx')}>Narxlar</a>
        <a href={section('aloqa')}>Aloqa</a>
      </nav>
      <div className="kl-nav-actions">
        <Link to="/login" className="kl-nav-login" aria-current={pathname === '/login' ? 'page' : undefined}>Kirish</Link>
        <Link to="/register" className="kl-cta sm kl-nav-register" aria-current={pathname === '/register' ? 'page' : undefined}>Ro‘yxatdan o‘tish</Link>
        <a href={section('yaratish')} className="kl-cta sm kl-nav-create">Yaratish <span aria-hidden="true">↗</span></a>
      </div>
      <div className="kl-nav-mobile-actions">
        <a href={section('yaratish')} className="kl-cta sm kl-nav-create" onClick={() => setMenuOpen(false)}>Yaratish <span aria-hidden="true">↗</span></a>
        <button className={`kl-menu-toggle ${menuOpen ? 'is-open' : ''}`} type="button" aria-label={menuOpen ? 'Menyuni yopish' : 'Menyuni ochish'} aria-expanded={menuOpen} aria-controls="kl-mobile-menu" onClick={() => setMenuOpen(value => !value)}><span /><span /></button>
      </div>
      <nav className="kl-mobile-menu" id="kl-mobile-menu" aria-label="Mobil menyu" hidden={!menuOpen}>
        <a href={section('shablonlar')} onClick={() => setMenuOpen(false)}>Shablonlar <span aria-hidden="true">↗</span></a>
        <a href={section('funksiyalar')} onClick={() => setMenuOpen(false)}>Imkoniyatlar <span aria-hidden="true">↗</span></a>
        <a href={section('kuylar')} onClick={() => setMenuOpen(false)}>Kuylar <span aria-hidden="true">↗</span></a>
        <a href={section('narx')} onClick={() => setMenuOpen(false)}>Narxlar <span aria-hidden="true">↗</span></a>
        <a href={section('aloqa')} onClick={() => setMenuOpen(false)}>Aloqa <span aria-hidden="true">↗</span></a>
        <div className="kl-mobile-auth">
          <Link to="/login" onClick={() => setMenuOpen(false)} aria-current={pathname === '/login' ? 'page' : undefined}>Kirish</Link>
          <Link to="/register" onClick={() => setMenuOpen(false)} aria-current={pathname === '/register' ? 'page' : undefined}>Ro‘yxatdan o‘tish <span aria-hidden="true">↗</span></Link>
        </div>
      </nav>
    </header>
  )
}
