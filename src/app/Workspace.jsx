import { useCallback, useState } from 'react'
import { ROLE_LABEL } from '../config/constants'
import { useToast } from '../shared/hooks/useToast'
import Toast from '../shared/ui/Toast'
import AppShell from './AppShell'
import { AREAS } from './areas'

/** Espacio de trabajo de un usuario ya autenticado: menú del rol + la pantalla de su rol. */
export default function Workspace({ user, onLogout }) {
  const area = AREAS[user.role]
  const [page, setPage] = useState(area.home)
  const { toast, notify } = useToast()

  // Errores al cargar datos: sesión vencida → salir; cualquier otro → avisar.
  const onError = useCallback((e) => (e.status === 401 ? onLogout() : notify(e.message)), [onLogout, notify])

  return (
    <AppShell
      nav={area.nav}
      page={page}
      onNavigate={setPage}
      user={user}
      roleLabel={ROLE_LABEL[user.role]}
      onLogout={onLogout}
    >
      <area.Component user={user} page={page} setPage={setPage} notify={notify} onError={onError} />
      <Toast message={toast} />
    </AppShell>
  )
}
