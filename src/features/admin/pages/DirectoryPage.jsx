import { useState } from 'react'
import PageHeader from '../../../shared/ui/PageHeader'
import PanelHead from '../../../shared/ui/PanelHead'
import SearchBox from '../../../shared/ui/SearchBox'
import MetricCard, { MetricGrid } from '../../../shared/ui/MetricCard'
import AccountStatus from '../components/AccountStatus'
import { countActive } from '../adminModel'

const ALL = 'Todos los roles'

export default function DirectoryPage({ accounts, catalog, groupsByUser }) {
  const [query, setQuery] = useState('')
  const [role, setRole] = useState(ALL)
  const visible = accounts.filter(
    (a) => (role === ALL || a.role === role) && (a.name + a.email).toLowerCase().includes(query.toLowerCase()),
  )

  return (
    <>
      <PageHeader
        title="Directorio académico"
        subtitle="Consulta los usuarios por rol y los grupos a los que pertenecen."
      />
      <MetricGrid>
        <MetricCard label="Docentes" value={countActive(accounts, 'Docente')} sub="Cuentas activas" />
        <MetricCard label="Estudiantes" value={countActive(accounts, 'Estudiante')} sub="Cuentas activas" />
        <MetricCard
          label="Administradores"
          value={countActive(accounts, 'Administrador')}
          sub="Gestión de plataforma"
        />
        <MetricCard label="Grupos" value={catalog.groups.length} sub="Grupos activos" />
      </MetricGrid>
      <section className="panel">
        <PanelHead
          title="Personal y alumnado"
          subtitle="Docentes: grupos que imparten · Estudiantes: grupos en los que están inscritos"
        />
        <div className="toolbar">
          <SearchBox value={query} onChange={setQuery} placeholder="Buscar por nombre o correo..." />
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option>{ALL}</option>
            <option>Docente</option>
            <option>Estudiante</option>
            <option>Administrador</option>
          </select>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>NOMBRE</th>
                <th>CORREO</th>
                <th>ROL</th>
                <th>GRUPOS</th>
                <th>ESTADO</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((a) => (
                <tr key={a.id}>
                  <td>
                    <b>{a.name}</b>
                  </td>
                  <td>{a.email}</td>
                  <td>{a.role}</td>
                  <td>{a.role === 'Administrador' ? '—' : (groupsByUser[a.id] || []).join(', ') || 'Sin grupo'}</td>
                  <td>
                    <AccountStatus status={a.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
