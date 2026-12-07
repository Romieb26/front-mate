export default function StudentActivityTable({ tasks = [] }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>ACTIVIDAD</th>
            <th>FECHA</th>
            <th>INTENTOS</th>
            <th>CALIFICACIÓN</th>
            <th>ESTADO</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((t) => (
            <tr key={t.id}>
              <td>
                <b>{t.title}</b>
                <small>{t.topic}</small>
              </td>
              <td>{t.due}</td>
              <td>
                {t.used} / {t.attempts}
              </td>
              <td>
                <b>{t.score}</b>
              </td>
              <td>
                <span className={'status ' + (t.status === 'Completada' ? 'done-status' : 'pending-status')}>
                  {t.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
