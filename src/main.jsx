import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles/invite-base.css'
import './styles/fx.css'
import App from './App.jsx'

// "Yengil rejim": iPhone/iPad'dan boshqa sensorli qurilmalarda (o'rta va arzon Android telefonlar)
// og'ir effektlar o'chiriladi — orqa fon xiralashtirish, plyonka donadorligi, iframe namunalar va h.k.
// Sinash uchun: ?lite=1 yoki ?lite=0
;(() => {
  const q = new URLSearchParams(location.search).get('lite')
  const ua = navigator.userAgent
  const iOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  const touch = matchMedia('(pointer: coarse)').matches
  const lite = q === '1' || (q !== '0' && touch && !iOS)
  // iframe ichidagi namunalar ota sahifadan rejimni meros qiladi
  let parentLite = false
  try { parentLite = window.top !== window && window.top.document.documentElement.classList.contains('lite') } catch { /* cross-origin */ }
  if (lite || parentLite) document.documentElement.classList.add('lite')
})()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)
