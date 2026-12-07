// Texto legible de los eventos de interacción para el docente. Sin React ni red.
import { LAB_LABEL } from '../../config/constants'

const TYPE_LABEL = {
  acceso: 'Acceso a la plataforma',
  sesion_inicio: 'Inicio de sesión en laboratorio',
  sesion_fin: 'Fin de sesión en laboratorio',
  practica_inicio: 'Inició una práctica',
  practica_fin: 'Terminó una práctica',
  ejecucion: 'Ejecución',
  operacion: 'Operación',
  envio: 'Envío de resultado',
  error: 'Error',
  asistencia: 'Asistencia del modelo local',
}

export const eventLabel = (type) => TYPE_LABEL[type] || type

export const labLabel = (key) => (key ? LAB_LABEL[key] || key : '—')

const humanize = (text) => String(text).replace(/_/g, ' ')

/** Resumen corto de lo que contiene el evento (`payload`). */
export function eventDetail(event) {
  const p = event.payload || {}
  switch (event.event_type) {
    case 'envio':
      return p.score != null ? `${p.score} / ${p.max_score} puntos${p.success ? ' · aprobado' : ''}` : ''
    case 'practica_fin':
      return p.duration_seconds != null ? `Duración: ${p.duration_seconds} s` : ''
    case 'practica_inicio':
      return p.attempt_number ? `Intento ${p.attempt_number}` : ''
    case 'sesion_inicio':
    case 'sesion_fin':
      return p.modo === 'libre' ? 'Exploración libre' : p.modo === 'practica' ? 'Práctica' : ''
    default: {
      const parts = []
      if (p.op) parts.push(humanize(p.op))
      if (p.message) parts.push(p.message)
      return parts.join(' · ')
    }
  }
}
