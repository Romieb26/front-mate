import Modal from '../../../shared/ui/Modal'
import { useForm } from '../../../shared/hooks/useForm'

export default function PeriodFormModal({ item, onSubmit, onClose }) {
  const isEdit = !!item
  const { field, busy, submit } = useForm({
    name: item?.name ?? '',
    year: item?.year ?? new Date().getFullYear(),
    start_date: item?.start_date ?? '',
    end_date: item?.end_date ?? '',
  })
  return (
    <Modal
      title={isEdit ? 'Editar periodo' : 'Nuevo periodo'}
      subtitle="Completa los datos y guarda."
      onClose={onClose}
      busy={busy}
      onSubmit={() => submit((v) => onSubmit(item?.id, v), onClose)}
    >
      <label>Nombre<input {...field('name')} placeholder="Sep-Dic 2026" /></label>
      {!isEdit && <label>Año<input type="number" {...field('year')} /></label>}
      <div className="form-row">
        <label>Inicio<input type="date" {...field('start_date')} /></label>
        <label>Fin<input type="date" {...field('end_date')} /></label>
      </div>
    </Modal>
  )
}
