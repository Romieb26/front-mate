// Transformaciones puras (sin React ni red) de lo que devuelve la API.
import { LAB_LABEL } from '../../config/constants'
import { fmtDate } from '../../shared/utils/format'

/** Prácticas asignadas + intentos → tarjetas con su estado, intentos usados y mejor calificación. */
export function buildTasks(assignments, attempts) {
  return assignments.map((a) => {
    const acts = a.practice.activities
    const mine = attempts.filter((t) => t.assignment_id === a.id)
    const submitted = mine.filter((t) => t.status === 'enviado')
    const activities = acts.map((x) => ({
      id: x.id,
      title: x.title,
      lab_key: x.lab_key,
      ok: submitted.some((t) => t.activity_id === x.id && t.success),
      used: mine.filter((t) => t.activity_id === x.id).length,
      open: mine.some((t) => t.activity_id === x.id && t.status === 'en_progreso'),
    }))
    const completed = activities.length > 0 && activities.every((x) => x.ok || x.used >= a.max_attempts)
    const best = submitted.length ? Math.max(...submitted.map((t) => (t.score / t.max_score) * 10)) : null
    return {
      id: a.id,
      title: a.practice.title,
      topic: LAB_LABEL[acts[0]?.lab_key] || '—',
      labTitle: LAB_LABEL[acts[0]?.lab_key],
      due: fmtDate(a.due_date),
      attempts: a.max_attempts,
      used: mine.length,
      activities,
      status: completed ? 'Completada' : 'Pendiente',
      score: best != null ? best.toFixed(1) : '—',
    }
  })
}

/** Actividades asignadas agrupadas por laboratorio: cuántas lleva completas de cada tema. */
export function progressByLab(tasks) {
  const byLab = new Map()
  tasks.forEach((t) =>
    t.activities.forEach((a) => {
      const row = byLab.get(a.lab_key) || { labKey: a.lab_key, total: 0, done: 0 }
      row.total += 1
      if (a.ok) row.done += 1
      byLab.set(a.lab_key, row)
    }),
  )
  return [...byLab.values()].map((r) => ({
    ...r,
    title: LAB_LABEL[r.labKey] || r.labKey,
    pct: Math.round((r.done / r.total) * 100),
  }))
}

/** Mejor calificación (sobre 10) entre las prácticas con envío; null si aún no hay. */
export function bestResult(tasks) {
  const scored = tasks.filter((t) => t.score !== '—').map((t) => ({ title: t.title, value: Number(t.score) }))
  return scored.length ? scored.reduce((best, t) => (t.value > best.value ? t : best)) : null
}

/** Intentos que le quedan en las actividades pendientes. */
export const attemptsLeft = (tasks) =>
  tasks
    .filter((t) => t.status === 'Pendiente')
    .reduce(
      (sum, t) => sum + t.activities.filter((a) => !a.ok).reduce((s, a) => s + Math.max(0, t.attempts - a.used), 0),
      0,
    )

export function computeStudentStats(tasks, metrics) {
  const pending = tasks.filter((t) => t.status === 'Pendiente').length
  const avg = metrics?.stats.avg_score_pct
  return {
    pending,
    done: tasks.length - pending,
    attempts: metrics?.stats.attempts_total || 0,
    progress: Math.round(metrics?.progress_pct || 0),
    activitiesDone: metrics?.activities_completed || 0,
    activitiesTotal: metrics?.activities_expected || 0,
    average: avg != null ? (avg / 10).toFixed(1) : '—',
  }
}
