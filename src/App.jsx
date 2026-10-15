import { Route, Routes } from 'react-router-dom'
import Landing from './pages/Landing.jsx'
import InvitationPage from './pages/InvitationPage.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/i/:slug" element={<InvitationPage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
