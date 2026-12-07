import { useCallback, useEffect, useState } from 'react'
import { studentApi } from './studentApi'
import { buildTasks } from './studentModel'

/** Datos del estudiante: sus grupos, prácticas asignadas (con intentos) y métricas. */
export function useStudentData(user, { onError }) {
  const [groups, setGroups] = useState([])
  const [tasks, setTasks] = useState([])
  const [metrics, setMetrics] = useState(null)

  const reload = useCallback(async () => {
    const [assignments, attempts, met, gs] = await Promise.all([
      studentApi.listAssignments(),
      studentApi.listAttempts(),
      studentApi.getMetrics(user.id),
      studentApi.listGroups(),
    ])
    setGroups(gs.map((g) => ({ id: g.id, label: g.name })))
    setMetrics(met)
    setTasks(buildTasks(assignments, attempts))
  }, [user.id])

  useEffect(() => {
    reload().catch(onError)
  }, [reload]) // eslint-disable-line react-hooks/exhaustive-deps

  return { groups, tasks, metrics, reload }
}
