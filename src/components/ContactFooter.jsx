import { Link } from 'react-router-dom'
import Brand from './Brand.jsx'
import { SITE } from '../config.js'
import './contact-footer.css'

const telegram = `https://t.me/${SITE.adminTelegram}`
const phone = `tel:${SITE.adminPhone.replace(/[^\d+]/g, '')}`

function ContactIcon({ type }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {type === 'telegram' ? <><path d="m21 3-4 18-6-5-4 3 1-6L21 3ZM8 13l-5-2L21 3M11 16l10-13" /></>
      : type === 'phone' ? <path d="M8 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-4l-5-2-2 3a14 14 0 0 1-7-7l3-2-2-5Z" />
        : <><path d="M5 5h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 3v-3H3V7a2 2 0 0 1 2-2Z" /><path d="M7 10h10M7 14h6" /></>}
  </svg>
}

export function ContactSection() {
  return (
    <section className="kl-contact" id="aloqa" aria-labelledby="contact-title">
      <div className="kl-contact-intro">
        <p className="kl-kicker">Keling, gaplashamiz</p>
        <h2 id="contact-title">Yaxshi kuningizga<br /><em>birga tayyorlanamiz.</em></h2>
        <p className="kl-contact-lead">Shablon tanlashdan so‘nggi tafsilotgacha — yoningizdamiz. Savolingiz yoki o‘zingizga xos g‘oyangiz bo‘lsa, bemalol yozing.</p>
        <div className="kl-contact-hours"><span aria-hidden="true">◷</span><div><b>Suhbat uchun vaqt</b><span>Har kuni, 09:00 — 21:00</span></div></div>
        <div className="kl-contact-signature"><span aria-hidden="true">❦</span><p>Siz quvonchni o‘ylang,<br />taklifnomani birga hal qilamiz.</p></div>
      </div>

      <div className="kl-contact-options">
        <a className="kl-telegram-card" href={telegram} target="_blank" rel="noopener noreferrer">
          <div className="kl-telegram-top"><span className="kl-contact-icon"><ContactIcon type="telegram" /></span><span>SUHBAT SHU YERDAN BOSHLANADI</span><span className="kl-contact-arrow" aria-hidden="true">↗</span></div>
          <h3>Bir xabar.<br /><i>Bir go‘zal boshlanish.</i></h3>
          <p>Buyurtma, savol yoki shunchaki maslahat — Telegram’da yozing.</p>
          <div className="kl-telegram-bottom"><span>@{SITE.adminTelegram}</span><span className="kl-telegram-cta">Yozish <span aria-hidden="true">↗</span></span></div>
          <span className="kl-contact-postmark" aria-hidden="true">k</span>
        </a>
        <div className="kl-contact-secondary">
          <a className="kl-contact-option" href={phone}>
            <span className="kl-contact-icon"><ContactIcon type="phone" /></span>
            <span className="kl-contact-option-copy"><small>Ovozli suhbat qulaymi?</small><b>{SITE.adminPhone}</b><span>Qo‘ng‘iroq qiling</span></span>
            <span className="kl-contact-arrow" aria-hidden="true">↗</span>
          </a>
          <a className="kl-contact-option" href="#savollar">
            <span className="kl-contact-icon"><ContactIcon type="chat" /></span>
            <span className="kl-contact-option-copy"><small>Balki javobi shu yerdadir</small><b>Ko‘p so‘raladigan savollar</b><span>Tariflar, buyurtma va taklifnomalar haqida</span></span>
            <span className="kl-contact-arrow" aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  )
}

export function LandingFooter() {
  return (
    <footer className="kl-foot">
      <div className="kl-footer-inner">
        <div className="kl-footer-invitation">
          <div><p className="kl-footer-eyebrow">YAXSHI KUNLAR KUTILMASIN</p><h2>Quvonchingizga <em>taklif qiling.</em></h2></div>
          <a className="kl-footer-start" href="#yaratish"><span>Taklifnoma yaratish</span><span className="kl-footer-round" aria-hidden="true">↗</span></a>
        </div>

        <div className="kl-footer-grid">
          <div className="kl-footer-brand">
            <Brand className="kl-brand-footer" />
            <p>Qadimiy odat — zamonaviy libosda.<br />Yaqinlarni bir davraga jamlaydigan<br />elektron taklifnomalar.</p>
            <span className="kl-footer-made"><span aria-hidden="true">✦</span> Mehr bilan, O‘zbekistonda</span>
          </div>
          <nav className="kl-footer-links" aria-label="Footer: sayt bo‘limlari"><h3>Kashf eting</h3><a href="#shablonlar">Shablonlar</a><a href="#kuylar">Kuylar</a><a href="#narx">Tariflar</a><a href="#savollar">Savol-javob</a></nav>
          <nav className="kl-footer-links" aria-label="Footer: hisob va aloqa"><h3>Birga boshlaymiz</h3><Link to="/register">Ro‘yxatdan o‘tish</Link><Link to="/login">Hisobga kirish</Link><a href={telegram} target="_blank" rel="noopener noreferrer">Telegram <span aria-hidden="true">↗</span></a><a href="#aloqa">Bog‘lanish</a></nav>
          <div className="kl-footer-studio"><span className="kl-footer-eyebrow">G‘OYADAN GO‘ZAL TAJRIBAGACHA</span><a href={SITE.authorUrl} target="_blank" rel="noopener noreferrer"><span>{SITE.author}</span><span aria-hidden="true">↗</span></a><p>Dizayn va dasturlash.<br />Har bir tafsilotga e’tibor bilan.</p></div>
        </div>

        <div className="kl-footer-bottom"><span>© {new Date().getFullYear()} Kelinglar</span><span>Yaqinlarni yaqinlashtiramiz.</span><a href="#bosh-sahifa">Yuqoriga <span aria-hidden="true">↑</span></a></div>
      </div>
    </footer>
  )
}
