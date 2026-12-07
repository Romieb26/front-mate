import { useCallback, useEffect, useState } from 'react'
import { LAB_KEY } from '../../config/constants'
import { teacherApi } from './teacherApi'
import { buildTeacherData } from './teacherModel'

const EMPTY = { groups: [], students: [], practices: [] }

/** Datos del docente (grupos, estudiantes con métricas, prácticas) y la acción de crear/asignar una práctica. */
export function useTeacherData({ notify, onError }) {
  const [data, setData] = useState(EMPTY)

  const reload = useCallback(async () => {
    const rawGroups = await teacherApi.listGroups()
    const [assignments, ...perGroup] = await Promise.all([
      teacherApi.listAssignments(),
      ...rawGroups.map((g) => Promise.all([teacherApi.listGroupStudents(g.id), teacherApi.getGroupMetrics(g.id)])),
    ])
    setData(buildTeacherData(rawGroups, assignments, perGroup))
  }, [])

  useEffect(() => {
    reload().catch(onError)
  }, [reload]) // eslint-disable-line react-hooks/exhaustive-deps

  /** Crea la práctica y la asigna al grupo elegido. Devuelve true si todo salió bien. */
  const savePractice = async (p) => {
    if (!p.title.trim()) {
      notify('Escribe el título de la práctica')
      return false
    }
    const group = data.groups.find((g) => g.label === (p.group || data.groups[0]?.label))
    if (!group) {
      notify('No tienes grupos asignados')
      return false
    }
    try {
      const created = await teacherApi.createPractice({
        title: p.title.trim(),
        description: p.description || null,
        activities: [{ title: p.topic, lab_key: LAB_KEY[p.topic] }],
      })
      await teacherApi.assignPractice(created.id, {
        group_id: group.id,
        due_date: p.due ? new Date(p.due + 'T23:59:00').toISOString() : null,
        max_attempts: Number(p.attempts) || 2,
      })
      notify('Práctica creada y asignada correctamente')
      reload().catch((e) => notify(e.message))
      return true
    } catch (e) {
      notify(e.message)
      return false
    }
  }

  return { ...data, reload, savePractice }
}
