import { useState } from 'react'
import './student.css'
import { useStudentData } from './useStudentData'
import { computeStudentStats } from './studentModel'
import { usePracticeSession } from '../practice-session/usePracticeSession'
import StudentSummaryPage from './pages/StudentSummaryPage'
import StudentPracticesPage from './pages/StudentPracticesPage'
import StudentLabsPage from './pages/StudentLabsPage'
import StudentResultsPage from './pages/StudentResultsPage'
import StudentProgressPage from './pages/StudentProgressPage'

/** Espacio del estudiante: elige la página según la opción del menú (`page`). */
export default function StudentArea({ user, page, setPage, notify, onError }) {
  const { groups, tasks, metrics, reload } = useStudentData(user, { onError })
  const [activeLab, setActiveLab] = useState('') // clave del laboratorio abierto

  const practice = usePracticeSession({
    notify,
    onStarted: (labKey) => {
      setPage('Laboratorios')
      setActiveLab(labKey)
    },
    onLeft: () => {
      setActiveLab('')
      setPage('Prácticas asignadas')
    },
    onSubmitted: reload,
  })

  const stats = computeStudentStats(tasks, metrics)

  switch (page) {
    case 'Mi resumen':
      return <StudentSummaryPage user={user} groups={groups} tasks={tasks} stats={stats} setPage={setPage} />
    case 'Prácticas asignadas':
      return <StudentPracticesPage tasks={tasks} onStart={practice.start} notify={notify} />
    case 'Laboratorios':
      return <StudentLabsPage activeLab={activeLab} setActiveLab={setActiveLab} practice={practice} />
    case 'Actividades y resultados':
      return <StudentResultsPage tasks={tasks} stats={stats} notify={notify} />
    case 'Mi avance':
      return <StudentProgressPage tasks={tasks} stats={stats} />
    default:
      return null
  }
}
