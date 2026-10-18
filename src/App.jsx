import { Route, Routes } from 'react-router-dom'
import Landing from './pages/Landing.jsx'
import InvitationPage from './pages/InvitationPage.jsx'
import NotFound from './pages/NotFound.jsx'
import AuthPage from './pages/AuthPage.jsx'
import DashboardLayout from './pages/dashboard/DashboardLayout.jsx'
import DashboardOverview from './pages/dashboard/DashboardOverview.jsx'
import InvitationsPage from './pages/dashboard/InvitationsPage.jsx'
import CreateInvitationPage from './pages/dashboard/CreateInvitationPage.jsx'
import InvitationEditorPage from './pages/dashboard/InvitationEditorPage.jsx'
import GuestsPage from './pages/dashboard/GuestsPage.jsx'
import WishesPage from './pages/dashboard/WishesPage.jsx'
import StatisticsPage from './pages/dashboard/StatisticsPage.jsx'
import BillingPage from './pages/dashboard/BillingPage.jsx'
import TelegramPage from './pages/dashboard/TelegramPage.jsx'
import OwnersPage from './pages/dashboard/OwnersPage.jsx'
import SettingsPage from './pages/dashboard/SettingsPage.jsx'

export default function App() {
  return <Routes>
    <Route path="/" element={<Landing/>}/>
    <Route path="/login" element={<AuthPage key="login" mode="login"/>}/>
    <Route path="/register" element={<AuthPage key="register" mode="register"/>}/>
    <Route path="/dashboard" element={<DashboardLayout/>}>
      <Route index element={<DashboardOverview/>}/>
      <Route path="invitations" element={<InvitationsPage/>}/>
      <Route path="create" element={<CreateInvitationPage/>}/>
      <Route path="invitations/:slug/edit" element={<InvitationEditorPage/>}/>
      <Route path="guests" element={<GuestsPage/>}/>
      <Route path="wishes" element={<WishesPage/>}/>
      <Route path="statistics" element={<StatisticsPage/>}/>
      <Route path="billing" element={<BillingPage/>}/>
      <Route path="telegram" element={<TelegramPage/>}/>
      <Route path="owners" element={<OwnersPage/>}/>
      <Route path="settings" element={<SettingsPage/>}/>
    </Route>
    <Route path="/i/:slug" element={<InvitationPage/>}/>
    <Route path="*" element={<NotFound/>}/>
  </Routes>
}
