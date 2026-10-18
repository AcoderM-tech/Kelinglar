import './landing.css'

export default function NotFound({ text = "Bunday sahifa yo'q." }) {
  return (
    <main className="kl kl-nf">
      <p className="kl-nf-code">404</p>
      <h1>{text}</h1>
      <a className="kl-cta big" href="/">Bosh sahifaga</a>
    </main>
  )
}
