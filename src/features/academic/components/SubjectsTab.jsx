import { BookMarked } from 'lucide-react'
import { ListRow, RowActions } from './ListRow'

export default function SubjectsTab({ subjects, onEdit, onRemove }) {
  return (
    <div className="admin-list">
      {subjects.map((s) => (
        <ListRow key={s.id} icon={<BookMarked />} title={s.name} subtitle={s.code}>
          <RowActions onEdit={() => onEdit(s)} onRemove={() => onRemove(s)} />
        </ListRow>
      ))}
      {subjects.length === 0 && <div className="empty">Aún no hay asignaturas. Crea la primera.</div>}
    </div>
  )
}
