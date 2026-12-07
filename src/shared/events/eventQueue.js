// Cola de eventos de interacción: se acumulan y se envían en lote a /events/batch
// (cada 4 s, antes de enviar una práctica y al cerrar sesión o la pestaña).
import { api } from '../api/client'

const MAX_QUEUED = 2000
const BATCH_SIZE = 500
const queue = []
let flushing = false

/** Registra un evento de la sesión de práctica `session`; sin sesión no hace nada. */
export function logEvent(session, type, payload = {}) {
  if (!session) return
  queue.push({
    event_type: type,
    lab_key: session.labKey,
    attempt_id: session.attemptId,
    payload,
    occurred_at: new Date().toISOString(),
  })
  if (queue.length > MAX_QUEUED) queue.splice(0, queue.length - MAX_QUEUED)
}

export async function flushEvents() {
  if (!queue.length || flushing) return
  flushing = true
  const batch = queue.splice(0, BATCH_SIZE)
  try {
    await api.post('/events/batch', { events: batch })
  } catch (e) {
    // Sin conexión o error del servidor: se reintenta en el siguiente envío.
    if (e.status === 0 || e.status >= 500) queue.unshift(...batch)
  } finally {
    flushing = false
  }
}

/** Envío periódico y al cerrar la pestaña. Devuelve la función que lo detiene. */
export function startEventAutoFlush(intervalMs = 4000) {
  const id = setInterval(flushEvents, intervalMs)
  const onUnload = () => {
    flushEvents()
  }
  window.addEventListener('beforeunload', onUnload)
  return () => {
    clearInterval(id)
    window.removeEventListener('beforeunload', onUnload)
  }
}
