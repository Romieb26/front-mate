import { Filter, Plus } from 'lucide-react'
import PageHeader from '../../../shared/ui/PageHeader'
import SearchBox from '../../../shared/ui/SearchBox'
import GroupSelect from '../components/GroupSelect'
import StudentTable from '../components/StudentTable'

export default function TeacherStudentsPage({
  groups,
  students,
  summary,
  query,
  setQuery,
  group,
  setGroup,
  notify,
  onView,
}) {
  return (
    <>
      <PageHeader
        title="Directorio de estudiantes"
        subtitle="Consulta los integrantes, asistencia y desempeño de cada grupo."
      >
        <button
          className="primary-btn"
          onClick={() => notify('El alta de estudiantes y su asignación a grupos la realiza el administrador')}
        >
          <Plus size={16} /> Agregar estudiante
        </button>
      </PageHeader>
      <div className="panel">
        <div className="toolbar">
          <SearchBox value={query} onChange={setQuery} placeholder="Buscar por nombre o correo..." />
          <GroupSelect groups={groups} value={group} onChange={setGroup} />
          <button className="outline-btn">
            <Filter size={15} /> Filtros
          </button>
        </div>
        <div className="group-summary">
          <div>
            <span>Grupo seleccionado</span>
            <b>{group}</b>
          </div>
          <div>
            <span>Estudiantes</span>
            <b>{students.length}</b>
          </div>
          <div>
            <span>Promedio del grupo</span>
            <b>{summary.average}</b>
          </div>
          <div>
            <span>Progreso promedio</span>
            <b>{summary.progress}%</b>
          </div>
        </div>
        <StudentTable items={students} onView={onView} />
      </div>
    </>
  )
}
