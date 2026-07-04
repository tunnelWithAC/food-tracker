import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppShell } from './ui/AppShell'
import { CartProvider } from './ui/CartContext'
import Tracking from './screens/Tracking'
import Planning from './screens/Planning'
import Weight from './screens/Weight'
import SettingsScreen from './screens/SettingsScreen'

function RootRedirect() {
  const isWide = window.matchMedia('(min-width: 768px)').matches
  return <Navigate to={isWide ? '/plan' : '/track'} replace />
}

export function AppRoutes() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route path="/track" element={<Tracking />} />
        <Route path="/plan" element={<Planning />} />
        <Route path="/weight" element={<Weight />} />
        <Route path="/settings" element={<SettingsScreen />} />
      </Routes>
    </AppShell>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <AppRoutes />
      </CartProvider>
    </BrowserRouter>
  )
}
