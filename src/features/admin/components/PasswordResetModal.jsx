import Modal from '../../../shared/ui/Modal'
import { useForm } from '../../../shared/hooks/useForm'

/** Asigna una contraseña nueva a una cuenta. onSubmit(id, values) → true/false. */
export default function PasswordResetModal({ account, onSubmit, onClose }) {
  const { field, busy, submit } = useForm({ password: '', confirm: '' })
  return (
    <Modal
      title="Restablecer contraseña"
      subtitle={`${account.name} · ${account.email}`}
      submitLabel="Cambiar contraseña"
      busy={busy}
      onClose={onClose}
      onSubmit={() => submit((v) => onSubmit(account.id, v), onClose)}
    >
      <label>
        Contraseña nueva
        <input type="password" {...field('password')} placeholder="Mínimo 8 caracteres" autoComplete="new-password" />
      </label>
      <label>
        Repite la contraseña
        <input type="password" {...field('confirm')} autoComplete="new-password" />
      </label>
      <p className="helper-note">Entrégasela a la persona por un medio seguro; podrá usarla de inmediato.</p>
    </Modal>
  )
}
