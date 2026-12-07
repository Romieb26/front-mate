import { Download } from 'lucide-react'
import PageHeader from '../../../shared/ui/PageHeader'
import { downloadCsv } from '../../../shared/utils/csv'
import SearchBox from '../../../shared/ui/SearchBox'
import MetricCard, { MetricGrid } from '../../../shared/ui/MetricCard'
import { ALL_GROUPS } from '../../../config/constants'
import StudentTable from '../components/StudentTable'

function exportReport(students, notify) {
  if (students.length === 0) {
    notify('No hay estudiantes para exportar con el filtro actual')
    return
  }
  downloadCsv(
    'resultados-estudiantes.csv',
    ['Estudiante', 'Correo', 'Grupo', 'Progreso (%)', 'Promedio (sobre 10)', 'Intentos', 'Éxito (%)', 'Estado'],
    students.map((s) => [
      s.name,
      s.email,
      s.group,
      s.attendance,
      s.attempts > 0 ? s.score.toFixed(1) : '',
      s.attempts,
      s.success != null ? Math.round(s.success) : '',
      s.status,
    ]),
  )
}

export default function TeacherResultsPage({ groups, practices, students, stats, query, setQuery, notify, onView }) {
  return (
    <>
      <PageHeader
        title="Registro de evaluaciones e intentos"
        subtitle="Consulta calificaciones, intentos realizados y avance por estudiante."
      >
        <button className="outline-btn" onClick={() => exportReport(students, notify)}>
          <Download size={16} /> Exportar reporte
        </button>
      </PageHeader>
      <div className="panel">
        <div className="toolbar">
          <select>
            <option>Todas las prácticas</option>
            {practices.map((p) => (
              <option key={p.id}>{p.title}</option>
            ))}
          </select>
          <select>
            <option>{ALL_GROUPS}</option>
            {groups.map((g) => (
              <option key={g.id}>{g.label}</option>
            ))}
          </select>
          <SearchBox value={query} onChange={setQuery} placeholder="Buscar estudiante..." />
        </div>
        <StudentTable items={students} onView={onView} results />
      </div>
      <MetricGrid lower>
        <MetricCard label="Intentos registrados" value={stats.totalAttempts} sub="En el periodo actual" />
        <MetricCard label="Promedio de intentos" value={stats.avgAttempts} sub="Por práctica asignada" />
        <MetricCard label="Tasa de aprobación" value={stats.passRate} sub="De las entregas evaluadas" />
        <MetricCard label="Progreso global" value={`${stats.progress}%`} sub="Actividades completadas" />
      </MetricGrid>
    </>
  )
}
