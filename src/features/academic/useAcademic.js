import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { academicApi as svc } from './academicApi'
import { validateGroup, validatePeriod, validateSubject } from './validation'

const EMPTY = { subjects: [], periods: [], groups: [], teachers: [], students: [] }

/**
 * Estado y acciones del módulo académico. La UI solo consume lo que este hook expone.
 * notify(msg): mostrar mensajes · onChanged(): avisar al resto de la app (p. ej. contadores).
 */
export function useAcademic({ notify, onChanged }) {
  const [data, setData] = useState(EMPTY)
  const [loading, setLoading] = useState(true)

  // ref para no recrear callbacks cuando el padre pasa funciones nuevas en cada render
  const cb = useRef({ notify, onChanged })
  cb.current = { notify, onChanged }

  const reload = useCallback(async () => {
    try {
      const [subjects, periods, groups, teachers, students] = await Promise.all([
        svc.listSubjects(), svc.listPeriods(), svc.listGroups(),
        svc.listActiveUsers('docente'), svc.listActiveUsers('estudiante'),
      ])
      setData({ subjects, periods, groups, teachers, students })
    } catch (e) {
      cb.current.notify(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { reload() }, [reload])

  const mutate = useCallback(async (action, okMessage) => {
    try {
      await action()
      cb.current.notify(okMessage)
      await reload()
      cb.current.onChanged?.()
      return true
    } catch (e) {
      cb.current.notify(e.message)
      return false
    }
  }, [reload])

  const reject = (message) => { cb.current.notify(message); return false }

  const subjectById = useMemo(() => Object.fromEntries(data.subjects.map((s) => [s.id, s])), [data.subjects])
  const periodById = useMemo(() => Object.fromEntries(data.periods.map((p) => [p.id, p])), [data.periods])

  const actions = {
    saveSubject: (id, v) => {
      const err = validateSubject(v, !!id)
      if (err) return reject(err)
      return mutate(
        () => (id ? svc.updateSubject(id, { name: v.name.trim() }) : svc.createSubject({ code: v.code.trim(), name: v.name.trim() })),
        id ? 'Asignatura actualizada' : 'Asignatura creada')
    },
    savePeriod: (id, v) => {
      const err = validatePeriod(v, !!id)
      if (err) return reject(err)
      const dates = { start_date: v.start_date, end_date: v.end_date }
      return mutate(
        () => (id ? svc.updatePeriod(id, { name: v.name.trim(), ...dates }) : svc.createPeriod({ name: v.name.trim(), year: Number(v.year), ...dates })),
        id ? 'Periodo actualizado' : 'Periodo creado')
    },
    saveGroup: (id, v) => {
      const err = validateGroup(v, !!id)
      if (err) return reject(err)
      const common = { name: v.name.trim(), cuatrimestre: Number(v.cuatrimestre), teacher_id: Number(v.teacher_id) }
      return mutate(
        () => (id ? svc.updateGroup(id, common) : svc.createGroup({ ...common, subject_id: Number(v.subject_id), period_id: Number(v.period_id) })),
        id ? 'Grupo actualizado' : 'Grupo creado')
    },
    deactivate: (resource, item) => mutate(() => svc.deactivate(resource, item.id), 'Dado de baja'),
    changeTeacher: (group, teacherId) => mutate(() => svc.updateGroup(group.id, { teacher_id: Number(teacherId) }), 'Docente asignado'),

    loadEnrolledIds: async (group) => (await svc.listGroupStudents(group.id)).map((s) => s.id),
    saveEnrollment: (group, selected, original) => {
      const toAdd = selected.filter((id) => !original.includes(id))
      const toRemove = original.filter((id) => !selected.includes(id))
      return mutate(async () => {
        if (toAdd.length) await svc.addGroupStudents(group.id, toAdd)
        for (const id of toRemove) await svc.removeGroupStudent(group.id, id)
      }, 'Estudiantes del grupo actualizados')
    },
  }

  return { ...data, loading, subjectById, periodById, actions }
}
