import { CalendarRange } from 'lucide-react'
import { ListRow, RowActions } from './ListRow'

export default function PeriodsTab({ periods, onEdit, onRemove }) {
  return (
    <div className="admin-list">
      {periods.map((p) => (
        <ListRow key={p.id} icon={<CalendarRange />} title={p.name} subtitle={`${p.start_date} a ${p.end_date}`}>
          <RowActions onEdit={() => onEdit(p)} onRemove={() => onRemove(p)} />
        </ListRow>
      ))}
      {periods.length === 0 && <div className="empty">Aún no hay periodos. Crea el primero.</div>}
    </div>
  )
}
