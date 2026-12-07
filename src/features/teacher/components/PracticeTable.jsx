export default function PracticeTable({ items }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>PRÁCTICA</th>
            <th>GRUPO</th>
            <th>ENTREGAS</th>
            <th>FECHA LÍMITE</th>
            <th>ESTADO</th>
          </tr>
        </thead>
        <tbody>
          {items.map((p) => (
            <tr key={p.id}>
              <td>
                <b>{p.title}</b>
                <small>{p.topic}</small>
              </td>
              <td>{p.group}</td>
              <td>
                <b>
                  {p.done}/{p.assigned}
                </b>
                <div className="mini-progress">
                  <i style={{ width: (p.assigned ? (p.done / p.assigned) * 100 : 0) + '%' }} />
                </div>
              </td>
              <td>{p.due}</td>
              <td>
                <span className="status active-status">{p.state}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
