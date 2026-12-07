import { useEffect, useMemo, useState } from 'react'
import { ALL_GROUPS } from '../../config/constants'
import { useTeacherData } from './useTeacherData'
import { computeTeacherStats, summarizeStudents } from './teacherModel'
import PracticeFormModal from './components/PracticeFormModal'
import TeacherSummaryPage from './pages/TeacherSummaryPage'
import TeacherStudentsPage from './pages/TeacherStudentsPage'
import TeacherPracticesPage from './pages/TeacherPracticesPage'
import TeacherResultsPage from './pages/TeacherResultsPage'
import TeacherSettingsPage from './pages/TeacherSettingsPage'
import TeacherStudentDetailPage from './pages/TeacherStudentDetailPage'
import PeriodMetricsPage from '../period-metrics/PeriodMetricsPage'

/** Espacio del docente: elige la página según la opción del menú (`page`). */
export default function TeacherArea({ page, setPage, notify, onError }) {
  const { groups, students, practices, savePractice } = useTeacherData({ notify, onError })
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState(ALL_GROUPS)
  const [creating, setCreating] = useState(false)
  const [detail, setDetail] = useState(null) // estudiante cuyo detalle se está viendo

  useEffect(() => setDetail(null), [page]) // al cambiar de página se cierra el detalle

  const filtered = useMemo(
    () =>
      students.filter(
        (s) =>
          (s.name + s.email).toLowerCase().includes(query.toLowerCase()) && (group === ALL_GROUPS || s.group === group),
      ),
    [students, query, group],
  )
  const stats = useMemo(() => computeTeacherStats(students), [students])
  const summary = useMemo(() => summarizeStudents(filtered), [filtered])
  const openCreate = () => setCreating(true)
  const showDetail = detail && (page === 'Grupos y estudiantes' || page === 'Resultados e intentos')

  return (
    <>
      {page === 'Resumen y métricas' && (
        <TeacherSummaryPage
          groups={groups}
          students={students}
          practices={practices}
          stats={stats}
          group={group}
          setGroup={setGroup}
          onCreate={openCreate}
        />
      )}
      {showDetail && <TeacherStudentDetailPage student={detail} onBack={() => setDetail(null)} onError={onError} />}
      {page === 'Grupos y estudiantes' && !detail && (
        <TeacherStudentsPage
          groups={groups}
          students={filtered}
          summary={summary}
          query={query}
          setQuery={setQuery}
          group={group}
          setGroup={setGroup}
          notify={notify}
          onView={setDetail}
        />
      )}
      {page === 'Prácticas y tareas' && (
        <TeacherPracticesPage practices={practices} onCreate={openCreate} setPage={setPage} />
      )}
      {page === 'Resultados e intentos' && !detail && (
        <TeacherResultsPage
          groups={groups}
          practices={practices}
          students={filtered}
          stats={stats}
          query={query}
          setQuery={setQuery}
          notify={notify}
          onView={setDetail}
        />
      )}
      {page === 'Métricas por periodo' && <PeriodMetricsPage onError={onError} />}
      {page === 'Configuración' && <TeacherSettingsPage />}

      {creating && <PracticeFormModal groups={groups} onSubmit={savePractice} onClose={() => setCreating(false)} />}
    </>
  )
}
