import Modal from '../../../shared/ui/Modal'
import { useForm } from '../../../shared/hooks/useForm'

export default function SubjectFormModal({ item, onSubmit, onClose }) {
  const isEdit = !!item
  const { field, busy, submit } = useForm({ code: item?.code ?? '', name: item?.name ?? '' })
  return (
    <Modal
      title={isEdit ? 'Editar asignatura' : 'Nueva asignatura'}
      subtitle="Completa los datos y guarda."
      onClose={onClose}
      busy={busy}
      onSubmit={() => submit((v) => onSubmit(item?.id, v), onClose)}
    >
      <label>Código<input {...field('code')} disabled={isEdit} placeholder="MD-101" /></label>
      <label>Nombre<input {...field('name')} placeholder="Matemáticas discretas" /></label>
    </Modal>
  )
}
