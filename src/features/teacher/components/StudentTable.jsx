import { Eye } from 'lucide-react'
import { initials } from '../../../shared/utils/format'

export default function StudentTable({ items, onView, results = false }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>ESTUDIANTE</th>
            <th>PROGRESO</th>
            <th>{results ? 'CALIFICACIÓN' : 'PROMEDIO'}</th>
            {results && <th>INTENTOS</th>}
            <th>ESTADO</th>
            <th>ACCIONES</th>
          </tr>
        </thead>
        <tbody>
          {items.map((s) => (
            <tr key={s.id}>
              <td>
                <div className="student-cell">
                  <div className="avatar student-avatar">{initials(s.name)}</div>
                  <div>
                    <b>{s.name}</b>
                    <small>{s.email}</small>
                  </div>
                </div>
              </td>
              <td>{s.attendance}%</td>
              <td>
                <b className={s.score < 7 ? 'low-score' : ''}>{s.score.toFixed(1)}/10</b>
              </td>
              {results && <td> {s.attempts} </td>}
              <td>
                <span
                  className={
                    'status ' +
                    (s.status === 'Entregado'
                      ? 'done-status'
                      : s.status === 'Pendiente'
                        ? 'pending-status'
                        : 'review-status')
                  }
                >
                  {s.status}
                </span>
              </td>
              <td>
                <button
                  className="row-action"
                  title="Ver detalle"
                  aria-label={`Ver detalle de ${s.name}`}
                  onClick={() => onView(s)}
                >
                  <Eye size={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {items.length === 0 && <div className="empty">No se encontraron estudiantes.</div>}
    </div>
  )
}
