// Cálculos puros (sin React ni red) para las pantallas del administrador.

/** Cuentas activas de un rol (los totales de las tarjetas no cuentan las dadas de baja). */
export const countActive = (accounts, role) => accounts.filter((a) => a.role === role && a.active).length

/**
 * Grupos de cada persona: el docente por `teacher_id`, el estudiante por su inscripción.
 * enrollments[i] es la lista de estudiantes del grupo groups[i].
 */
export function buildGroupsByUser(groups, enrollments) {
  const byUser = {}
  const add = (userId, name) => {
    ;(byUser[userId] ||= []).push(name)
  }
  groups.forEach((g, i) => {
    add(g.teacher_id, g.name)
    enrollments[i].forEach((student) => add(student.id, g.name))
  })
  return byUser
}

export const periodsLabel = (periods) => periods.map((p) => p.name).join(', ') || 'Sin periodo activo'

export const PASSWORD_MAX_BYTES = 72 // límite de bcrypt, igual que en el servidor
export const byteLength = (text) => new TextEncoder().encode(text).length
