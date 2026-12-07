import { GraduationCap, Users } from 'lucide-react'
import { ListRow, RowActions } from './ListRow'

function emptyHint({ subjects, periods, teachers }) {
  if (!subjects.length || !periods.length) return 'Primero crea al menos una asignatura y un periodo.'
  if (!teachers.length) return 'Primero crea una cuenta con rol Docente en «Gestión de cuentas».'
  return 'Crea el primero.'
}

export default function GroupsTab({ groups, subjectById, periodById, subjects, periods, teachers, onEdit, onRemove, onChangeTeacher, onEnroll }) {
  return (
    <div className="admin-list">
      {groups.map((g) => (
        <ListRow
          key={g.id}
          icon={<Users />}
          title={g.name}
          subtitle={`${subjectById[g.subject_id]?.name ?? 'Asignatura'} · ${periodById[g.period_id]?.name ?? 'Periodo'} · Cuatrimestre ${g.cuatrimestre}`}
        >
          <select className="group-teacher" value={g.teacher_id} title="Docente del grupo" onChange={(e) => onChangeTeacher(g, e.target.value)}>
            {!teachers.some((t) => t.id === g.teacher_id) && <option value={g.teacher_id}>Docente #{g.teacher_id}</option>}
            {teachers.map((t) => <option key={t.id} value={t.id}>{t.full_name}</option>)}
          </select>
          <button className="outline-btn" onClick={() => onEnroll(g)}><GraduationCap size={14} /> Estudiantes</button>
          <RowActions onEdit={() => onEdit(g)} onRemove={() => onRemove(g)} />
        </ListRow>
      ))}
      {groups.length === 0 && <div className="empty">Aún no hay grupos. {emptyHint({ subjects, periods, teachers })}</div>}
    </div>
  )
}
