import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import DashboardBuilder from './DashboardBuilder.jsx'
import { findInvitation } from '../../data/invitations.js'

/** Mavjud taklifnomani konstruktor holatiga aylantiradi (alohida qoralama kaliti bilan). */
function toDraft(invite) {
  return {
    tpl: invite.template,
    tariff: invite.tariff === 'bepul' ? 'bepul' : 'premium',
    music: invite.music,
    values: {
      names: invite.names || [],
      hosts: invite.hosts || '',
      age: invite.extra?.age ? String(invite.extra.age) : invite.extra?.years ? String(invite.extra.years) : '',
      date: invite.datetime?.slice(0, 10) || '',
      time: invite.datetime?.slice(11, 16) || '',
      venue: invite.venue?.name || '',
      address: invite.venue?.address || '',
      map: invite.venue?.mapUrl || '',
    },
  }
}

export default function InvitationEditorPage() {
  const { slug } = useParams()
  const invite = findInvitation(slug)
  const initial = useMemo(() => (invite ? toDraft(invite) : null), [invite])

  if (!invite) {
    return (
      <section className="dp-page">
        <div className="sneat-card">
          <h3>Taklifnoma topilmadi</h3>
          <Link to="/dashboard/invitations" className="btn-sneat-primary">Taklifnomalarga qaytish</Link>
        </div>
      </section>
    )
  }

  return (
    <section className="dp-page dp-create-page">
      <DashboardBuilder draftKey={`kelinglar:edit:${slug}`} initial={initial} startPath="malumot" editSlug={slug} />
    </section>
  )
}
