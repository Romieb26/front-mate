// Transformaciones y cálculos puros (sin React ni red) para las vistas del docente.
import { LAB_LABEL } from '../../config/constants'
import { fmtDate } from '../../shared/utils/format'

/** Valores iniciales del formulario de nueva práctica. */
export const newPractice = () => ({
  title: '',
  topic: 'Lógica proposicional',
  group: '',
  attempts: 2,
  due: new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10),
  description: '',
})

/**
 * Une grupos, asignaciones y, por grupo, [estudiantes, métricas] en lo que muestran las pantallas:
 * { groups, students, practices }.
 */
export function buildTeacherData(rawGroups, assignments, perGroup) {
  const groups = rawGroups.map((g) => ({ id: g.id, label: g.name }))
  const students = []
  const sizeOf = {}
  const doneOf = {}

  perGroup.forEach(([list, metrics], i) => {
    sizeOf[rawGroups[i].id] = list.length
    metrics.by_assignment.forEach((r) => {
      doneOf[r.assignment_id] = Math.round(((r.completion_pct || 0) / 100) * list.length)
    })
    const rowOf = Object.fromEntries(metrics.students.map((r) => [r.student_id, r]))
    list.forEach((s) => {
      const row = rowOf[s.id]
      const st = row?.stats
      const progress = Math.round(row?.progress_pct || 0)
      students.push({
        id: s.id,
        name: s.full_name,
        email: s.email,
        group: groups[i].label,
        attendance: progress,
        score: st?.avg_score_pct != null ? st.avg_score_pct / 10 : 0,
        attempts: st?.attempts_total || 0,
        success: st?.success_rate_pct,
        status: progress >= 100 ? 'Entregado' : st?.attempts_total ? 'En progreso' : 'Pendiente',
      })
    })
  })

  const practices = assignments.map((a) => ({
    id: a.id,
    title: a.practice.title,
    topic: LAB_LABEL[a.practice.activities[0]?.lab_key] || '—',
    group: groups.find((g) => g.id === a.group_id)?.label || '',
    due: fmtDate(a.due_date),
    assigned: sizeOf[a.group_id] || 0,
    done: doneOf[a.id] || 0,
    state: 'Activa',
  }))

  return { groups, students, practices }
}

const average = (list, pick) => (list.length ? list.reduce((sum, x) => sum + pick(x), 0) / list.length : null)

/** Métricas de todos los grupos del docente. */
export function computeTeacherStats(students) {
  const scored = students.filter((s) => s.attempts > 0)
  const rates = students.filter((s) => s.success != null)
  const totalAttempts = students.reduce((sum, s) => sum + s.attempts, 0)
  const passRate = average(rates, (s) => s.success)
  const progress = average(students, (s) => s.attendance)
  const low = scored.filter((s) => s.score < 7).length

  return {
    average: average(scored, (s) => s.score), // null si aún no hay intentos
    low,
    atRisk: scored.filter((s) => s.score < 6).length,
    pending: students.filter((s) => s.attendance < 100).length,
    distribution: [
      ['Excelente (9–10)', scored.filter((s) => s.score >= 9).length, '#16b981'],
      ['Bueno (8–8.9)', scored.filter((s) => s.score >= 8 && s.score < 9).length, '#3195ef'],
      ['Regular (7–7.9)', scored.filter((s) => s.score >= 7 && s.score < 8).length, '#8b75e8'],
      ['En riesgo (0–6.9)', low, '#fb6680'],
    ],
    priority: students.filter((s) => s.score < 7.5).slice(0, 3),
    totalAttempts,
    avgAttempts: students.length ? (totalAttempts / students.length).toFixed(1) : '—',
    passRate: passRate != null ? Math.round(passRate) + '%' : '—',
    progress: progress != null ? Math.round(progress) : 0,
  }
}

/** Resumen de la lista filtrada (grupo seleccionado). */
export function summarizeStudents(list) {
  const scored = list.filter((s) => s.attempts > 0)
  const avg = average(scored, (s) => s.score)
  const progress = average(list, (s) => s.attendance)
  return {
    average: avg != null ? avg.toFixed(1) + ' / 10' : '—',
    progress: progress != null ? Math.round(progress) : 0,
  }
}
