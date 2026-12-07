import { useState } from 'react'
import { KeyRound, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react'
import PageHeader from '../../../shared/ui/PageHeader'
import SearchBox from '../../../shared/ui/SearchBox'
import AccountStatus from '../components/AccountStatus'

export default function AccountsPage({
  accounts,
  currentUserId,
  onCreate,
  onEdit,
  onResetPassword,
  onDeactivate,
  onReactivate,
}) {
  const [query, setQuery] = useState('')
  const visible = accounts.filter((a) => (a.name + a.email + a.role).toLowerCase().includes(query.toLowerCase()))

  return (
    <>
      <PageHeader title="Gestión de cuentas" subtitle="Consulta, registra y administra los accesos de usuarios.">
        <button className="primary-btn" onClick={onCreate}>
          <Plus size={16} /> Nueva cuenta
        </button>
      </PageHeader>
      <section className="panel">
        <div className="toolbar">
          <SearchBox value={query} onChange={setQuery} placeholder="Buscar por nombre o correo..." />
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>NOMBRE</th>
                <th>CORREO</th>
                <th>ROL</th>
                <th>ESTADO</th>
                <th>ACCIONES</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((a) => {
                const isSelf = a.id === currentUserId
                return (
                  <tr key={a.id}>
                    <td>
                      <b>{a.name}</b>
                      {isSelf && <small>Tu cuenta</small>}
                    </td>
                    <td>{a.email}</td>
                    <td>{a.role}</td>
                    <td>
                      <AccountStatus status={a.status} />
                    </td>
                    <td className="row-actions">
                      <button
                        className="row-action"
                        onClick={() => onEdit(a)}
                        title="Editar"
                        aria-label={`Editar ${a.name}`}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        className="row-action"
                        onClick={() => onResetPassword(a)}
                        title="Restablecer contraseña"
                        aria-label={`Restablecer contraseña de ${a.name}`}
                      >
                        <KeyRound size={16} />
                      </button>
                      {a.active ? (
                        <button
                          className="row-action"
                          onClick={() => onDeactivate(a)}
                          disabled={isSelf}
                          title={isSelf ? 'No puedes darte de baja a ti mismo' : 'Dar de baja'}
                          aria-label={`Dar de baja a ${a.name}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      ) : (
                        <button
                          className="row-action"
                          onClick={() => onReactivate(a)}
                          title="Reactivar"
                          aria-label={`Reactivar a ${a.name}`}
                        >
                          <RotateCcw size={16} />
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
