import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import DashboardBuilder from './DashboardBuilder.jsx'

// /dashboard/create            — yangi taklifnoma (landingdagi qoralama bo'lsa, o'sha davom etadi)
// /dashboard/create?checkout=1 — landingdan kelganda: to'g'ridan-to'g'ri buyurtma (to'lov) qadami
// /dashboard/create?step=<path> — istalgan qadamni ochish (router uslubida)
export default function CreateInvitationPage() {
  const [query, setQuery] = useSearchParams()
  const startPath = query.has('checkout') || query.has('resume') ? 'buyurtma' : query.get('step') || undefined
  const onStepChange = useCallback(s => setQuery({ step: s.path }, { replace: true }), [setQuery])
  return (
    <section className="dp-page dp-create-page">
      <DashboardBuilder startPath={startPath} onStepChange={onStepChange} />
    </section>
  )
}
