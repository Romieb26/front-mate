export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('es-MX') : 'Sin fecha')

export const initials = (name = '') =>
  name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

export const fmtPct = (value) => (value == null ? '—' : Math.round(value) + '%')

/** El servidor da los promedios en porcentaje (0–100); aquí se muestran sobre 10. */
export const fmtScore10 = (pct) => (pct == null ? '—' : (pct / 10).toFixed(1))

export const fmtDateTime = (d) =>
  d ? new Date(d).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' }) : 'Sin actividad'

/** Segundos → "45 s", "12 min", "1 h 05 min". */
export function fmtDuration(seconds) {
  if (seconds == null) return '—'
  if (seconds < 60) return `${Math.round(seconds)} s`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes} min`
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')} min`
}
