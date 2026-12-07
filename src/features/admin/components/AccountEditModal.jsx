import Modal from '../../../shared/ui/Modal'
import { useForm } from '../../../shared/hooks/useForm'

/** Edita nombre, rol y estado de una cuenta. onSubmit(id, values) → true/false. */
export default function AccountEditModal({ account, isSelf, onSubmit, onClose }) {
  const { field, busy, submit } = useForm({ name: account.name, role: account.role, status: account.status })
  return (
    <Modal
      title="Editar cuenta"
      subtitle={account.email}
      busy={busy}
      onClose={onClose}
      onSubmit={() => submit((v) => onSubmit(account.id, v), onClose)}
    >
      <label>
        Nombre completo
        <input {...field('name')} />
      </label>
      <div className="form-row">
        <label>
          Rol
          <select {...field('role')} disabled={isSelf}>
            <option>Docente</option>
            <option>Estudiante</option>
            <option>Administrador</option>
          </select>
        </label>
        <label>
          Estado
          <select {...field('status')} disabled={isSelf}>
            <option>Activo</option>
            <option>Inactivo</option>
          </select>
        </label>
      </div>
      {isSelf && <p className="helper-note">No puedes cambiar tu propio rol ni darte de baja.</p>}
    </Modal>
  )
}
