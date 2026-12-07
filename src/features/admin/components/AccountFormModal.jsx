import Modal from '../../../shared/ui/Modal'
import { useForm } from '../../../shared/hooks/useForm'

/** Alta de cuenta. onSubmit(values) → true/false (true cierra el formulario). */
export default function AccountFormModal({ onSubmit, onClose }) {
  const { field, busy, submit } = useForm({ name: '', email: '', role: 'Docente', password: '' })
  return (
    <Modal
      title="Crear cuenta"
      subtitle="Registra un usuario y asigna su rol."
      submitLabel="Guardar cuenta"
      busy={busy}
      onClose={onClose}
      onSubmit={() => submit(onSubmit, onClose)}
    >
      <label>
        Nombre completo
        <input {...field('name')} placeholder="Nombre del usuario" />
      </label>
      <label>
        Correo institucional
        <input type="email" {...field('email')} placeholder="usuario@limd.edu.mx" />
      </label>
      <label>
        Contraseña inicial
        <input type="password" {...field('password')} placeholder="Mínimo 8 caracteres" autoComplete="new-password" />
      </label>
      <label>
        Rol
        <select {...field('role')}>
          <option>Docente</option>
          <option>Estudiante</option>
          <option>Administrador</option>
        </select>
      </label>
    </Modal>
  )
}
