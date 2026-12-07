import { useEffect, useMemo, useRef } from 'react'
import { flushEvents, logEvent } from '../../shared/events/eventQueue'

const EDIT_EVENT_INTERVAL_MS = 5000

/**
 * Telemetría de la exploración libre: el estudiante abre un laboratorio sin una práctica en curso.
 * Registra inicio y fin de sesión y las operaciones, sin intento asociado (attempt_id nulo), para que
 * el tiempo y la actividad cuenten también fuera de las prácticas calificadas.
 *
 * Devuelve el mismo contrato que usa el laboratorio en una práctica (`onState`, `onEvent`), o null
 * si no hay laboratorio abierto (`labKey` vacío). La sesión termina al cambiar de laboratorio o
 * al salir de la página.
 */
export function useFreeLabSession(labKey) {
  const session = useMemo(() => (labKey ? { labKey, attemptId: null } : null), [labKey])
  const firstSnapshot = useRef(true)
  const lastEdit = useRef(0)

  useEffect(() => {
    if (!session) return
    firstSnapshot.current = true
    lastEdit.current = 0
    logEvent(session, 'sesion_inicio', { origen: 'web', modo: 'libre' })
    return () => {
      logEvent(session, 'sesion_fin', { origen: 'web', modo: 'libre' })
      flushEvents()
    }
  }, [session])

  return useMemo(
    () =>
      session && {
        onState: (snap) => {
          const first = firstSnapshot.current
          firstSnapshot.current = false
          const now = Date.now()
          if (!first && now - lastEdit.current > EDIT_EVENT_INTERVAL_MS) {
            lastEdit.current = now
            logEvent(session, 'operacion', { op: 'edicion', ...snap })
          }
        },
        onEvent: (type, payload) => logEvent(session, type, payload),
      },
    [session],
  )
}
