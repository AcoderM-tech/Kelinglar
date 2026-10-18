// Dashboard konstruktori (Sneat dizayni). Mantiq landing bilan bir xil — src/builder/useInvitationBuilder.js
// Farqi: Premium'da chek shu yerda yuklanadi va so'rov backendga (src/lib/api.js) yuboriladi.
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { TEMPLATES } from '../../templates/index.js'
import { useInvitationBuilder } from '../../builder/useInvitationBuilder.js'
import { StepPane, DonePane, submitLabel, priceLabel } from '../../builder/StepFields.jsx'
import DashboardIcon from './DashboardIcon.jsx'
import './dashboard-builder.css'

export default function DashboardBuilder({ draftKey, initial, startPath, editSlug, onStepChange }) {
  const b = useInvitationBuilder({ mode: 'dashboard', draftKey, initial, startPath, editSlug, onStepChange })
  const { steps, step, index, go, result } = b
  const t = TEMPLATES[b.tpl] || TEMPLATES.muhr
  const track = useRef(null)
  const isLast = index === steps.length - 1

  useEffect(() => {
    track.current?.querySelector('.db-step-node.active')?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
  }, [index])

  if (result) {
    return (
      <div className="db-builder-container">
        <div className="sneat-card db-done-card">
          <DonePane skin="db" b={b} extra={
            <div className="db-done-actions">
              <Link to="/dashboard/invitations" className="btn-sneat-primary">Taklifnomalarim</Link>
              <button type="button" className="btn-sneat-outline" onClick={b.reset}>Yangi taklifnoma</button>
            </div>
          } />
        </div>
      </div>
    )
  }

  return (
    <div className="db-builder-container db-solo">
      <div className="sneat-card db-stepper-card">
        <div className="db-stepper-track" ref={track}>
          {steps.map((s, i) => {
            const cur = i === index
            const done = i < index
            return (
              <button key={s.path} type="button" className={`db-step-node ${cur ? 'active' : done ? 'completed' : ''}`} onClick={() => go(i)}>
                <span className="db-step-circle">{done ? <DashboardIcon name="check" size={14} /> : i + 1}</span>
                <span className="db-step-text">
                  <span className="db-step-title">{s.title}</span>
                  <small className="db-step-desc">{s.path === 'tarif' ? `${t.name} · ${b.tariff === 'bepul' ? 'Bepul' : 'Premium'}` : s.path === 'buyurtma' ? priceLabel(b.total) : s.path === 'malumot' ? b.ceremony.label : 'Premium'}</small>
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="sneat-card db-form-card">
        <div className="sneat-card-header db-form-header">
          <div>
            <h3 className="card-title">{index + 1}-qadam: {step.title}</h3>
            <span className="card-subtitle">{step.desc}</span>
          </div>
          <span className="db-step-counter">Qadam <b>{index + 1}</b> / {steps.length}</span>
        </div>
        <div className="db-form-body" key={step.path}>
          <StepPane skin="db" b={b} />
        </div>
        <div className="db-form-footer">
          {index > 0 ? <button type="button" className="btn-sneat-outline" onClick={() => go(index - 1)}>← Orqaga</button> : <div />}
          {!isLast ? (
            <button type="button" className="btn-sneat-primary" onClick={() => go(index + 1)}><span>Davom etish</span><DashboardIcon name="arrow" size={15} /></button>
          ) : (
            <button type="button" className="btn-sneat-primary db-submit-btn" onClick={b.submit} disabled={b.submitting}><span>{submitLabel(b)}</span><DashboardIcon name="arrow" size={15} /></button>
          )}
        </div>
      </div>
      {b.notice && <div className="bf-notice" role="status">{b.notice}</div>}
    </div>
  )
}
