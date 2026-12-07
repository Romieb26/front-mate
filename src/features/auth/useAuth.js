import { useCallback, useEffect, useState } from 'react'
import { api, clearToken, getToken } from '../../shared/api/client'
import { flushEvents } from '../../shared/events/eventQueue'

/** Sesión del usuario: recupera la sesión guardada al abrir la app, y permite entrar o salir. */
export function useAuth() {
  const [user, setUser] = useState(null)
  const [booting, setBooting] = useState(!!getToken())

  useEffect(() => {
    if (!getToken()) {
      setBooting(false)
      return
    }
    api
      .get('/auth/me')
      .then(setUser)
      .catch(clearToken)
      .finally(() => setBooting(false))
  }, [])

  const logout = useCallback(async () => {
    await flushEvents()
    clearToken()
    setUser(null)
  }, [])

  return { user, booting, login: setUser, logout }
}
