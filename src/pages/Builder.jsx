// Bosh sahifadagi konstruktor (landing dizayni). Mantiq — src/builder/useInvitationBuilder.js
// Bepul: shu yerning o'zida darhol yaratiladi. Premium: to'lov kabinetda (login → buyurtma qadami).
import { useRef } from 'react'
import './builder.css'
import { TEMPLATES } from '../templates/index.js'
import { useInvitationBuilder } from '../builder/useInvitationBuilder.js'
import { StepPane, DonePane, submitLabel, priceLabel } from '../builder/StepFields.jsx'

export default function Builder({ tpl, setTpl, music, setMusic, tariff, setTariff }) {
  const b = useInvitationBuilder({ mode: 'landing', tpl, setTpl, music, setMusic, tariff, setTariff })
  const { steps, step, index } = b
  const formTop = useRef(null)
  const t = TEMPLATES[b.tpl] || TEMPLATES.muhr

  const move = i => {
    b.go(i)
    const r = formTop.current?.getBoundingClientRect()
    if (r && r.top < 0) window.scrollBy({ top: r.top - 90, behavior: 'smooth' })
  }
  const isLast = index === steps.length - 1
  const sub = step.path === 'tarif' ? `${t.name} · ${priceLabel(b.total)}` : step.path === 'buyurtma' ? priceLabel(b.total) : b.ceremony.label

  return (
    <section className="kb" id="yaratish" style={{ '--ta': t.accent, '--tb': t.bg }}>
      <div className="kb-head">
        <p className="kl-kicker">Taklifnoma yaratish</p>
        <h2 className="kl-h2">Bir daqiqada <em>tayyor taklifnoma.</em></h2>
        <p className="kb-lead">Shablonni tanlang va bir necha ma’lumot kiriting — matn, suratlar va bezaklar shablonda tayyor. Bepul taklifnoma darhol yaratiladi.</p>
      </div>

      <div className="kb-body">
        <div className="kb-form" ref={formTop}>
          {b.result ? (
            <div className="kb-step open"><div className="kb-step-body"><div>
              <DonePane skin="kb" b={b} extra={<button type="button" className="bf-btn ghost" onClick={b.reset}>Yana bittasini yaratish</button>} />
            </div></div></div>
          ) : (
            <>
              <div className="kb-progress" role="group" aria-label={`Qadam ${index + 1} / ${steps.length}`}>
                <div className="kb-progress-heading">
                  <span>TAKLIFNOMA <i>·</i> QADAM {String(index + 1).padStart(2, '0')} / {String(steps.length).padStart(2, '0')}</span>
                  <b>{step.title}</b>
                </div>
                <div className="kb-progress-track" style={{ '--step-count': steps.length }}>
                  {steps.map((s, i) => (
                    <button type="button" key={s.path} className={i <= index ? 'done' : ''} onClick={() => move(i)} aria-label={`${i + 1}. ${s.title}`} title={`${i + 1}. ${s.title}`} />
                  ))}
                </div>
                <p>{step.desc}</p>
              </div>

              <div key={`${step.path}`} className="kb-step open">
                <div className="kb-step-head"><i>{index + 1}</i><b>{step.title}</b><small>{sub}</small></div>
                <div className="kb-step-body"><div>
                  <StepPane skin="kb" b={b} />
                  <div className="kb-nav">
                    {index > 0 && <button type="button" className="kl-cta ghost" onClick={() => move(index - 1)}>Orqaga</button>}
                    {!isLast
                      ? <button type="button" className="kl-cta" onClick={() => move(index + 1)}>Davom etish <span aria-hidden="true">→</span></button>
                      : <button type="button" className="kl-cta big" onClick={b.submit} disabled={b.submitting}>{submitLabel(b)}</button>}
                  </div>
                </div></div>
              </div>
            </>
          )}
        </div>
      </div>
      {b.notice && <div className="bf-notice" role="status">{b.notice}</div>}
    </section>
  )
}
