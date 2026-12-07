import { useEffect } from 'react'
import { useAuth } from '../features/auth/useAuth'
import LoginScreen from '../features/auth/LoginScreen'
import { startEventAutoFlush } from '../shared/events/eventQueue'
import Workspace from './Workspace'

export default function App() {
  const { user, booting, login, logout } = useAuth()
  useEffect(() => startEventAutoFlush(), [])

  if (!user) return booting ? null : <LoginScreen onLogin={login} />
  return <Workspace key={user.id} user={user} onLogout={logout} />
}
