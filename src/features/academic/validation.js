// Validaciones puras (sin React ni red). Devuelven un mensaje o null.
// Reflejan las restricciones del backend (schemas.py) para dar el error antes de enviar.

export const validateSubject = (v, isEdit) => {
  if (!isEdit && !v.code.trim()) return 'Escribe el código de la asignatura'
  if (!isEdit && v.code.trim().length > 30) return 'El código admite hasta 30 caracteres'
  if (v.name.trim().length < 2) return 'El nombre debe tener al menos 2 caracteres'
  return null
}

export const validatePeriod = (v, isEdit) => {
  if (v.name.trim().length < 2) return 'El nombre debe tener al menos 2 caracteres'
  if (!isEdit && !(Number(v.year) >= 2000 && Number(v.year) <= 2100)) return 'El año debe estar entre 2000 y 2100'
  if (!v.start_date || !v.end_date) return 'Indica la fecha de inicio y de fin'
  if (v.end_date < v.start_date) return 'La fecha final debe ser posterior a la inicial'
  return null
}

export const validateGroup = (v, isEdit) => {
  if (!v.name.trim()) return 'Escribe el nombre del grupo'
  const c = Number(v.cuatrimestre)
  if (!Number.isInteger(c) || c < 1 || c > 12) return 'El cuatrimestre debe estar entre 1 y 12'
  if (!v.teacher_id) return 'Selecciona un docente'
  if (!isEdit && (!v.subject_id || !v.period_id)) return 'Selecciona asignatura y periodo'
  return null
}
