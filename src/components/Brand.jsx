import { Link } from 'react-router-dom'

/** Kelinglar'ning muhrdan ilhomlangan, hamma sahifada bir xil ishlatiladigan belgisi. */
export default function Brand({ className = '' }) {
  return (
    <Link to="/" className={`kl-brand ${className}`.trim()} aria-label="Kelinglar — bosh sahifa">
      <img className="kl-brand-seal" src="/images/kelinglar-wax-seal.png" alt="" />
      <span className="kl-brand-word"><i>k</i>elinglar</span>
    </Link>
  )
}
