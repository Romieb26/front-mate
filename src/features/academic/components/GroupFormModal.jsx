import Modal from '../../../shared/ui/Modal'
import { useForm } from '../../../shared/hooks/useForm'

export default function GroupFormModal({ item, subjects, periods, teachers, onSubmit, onClose }) {
  const isEdit = !!item
  const { field, busy, submit } = useForm({
    name: item?.name ?? '',
    subject_id: item?.subject_id ?? subjects[0]?.id ?? '',
    period_id: item?.period_id ?? periods[0]?.id ?? '',
    cuatrimestre: item?.cuatrimestre ?? 1,
    teacher_id: item?.teacher_id ?? teachers[0]?.id ?? '',
  })
  return (
    <Modal
      title={isEdit ? 'Editar grupo' : 'Nuevo grupo'}
      subtitle={isEdit ? 'Completa los datos y guarda.' : 'Elige asignatura, periodo y docente responsable.'}
      onClose={onClose}
      busy={busy}
      onSubmit={() => submit((v) => onSubmit(item?.id, v), onClose)}
    >
      <label>Nombre del grupo<input {...field('name')} placeholder="3A" /></label>
      {!isEdit && (
        <div className="form-row">
          <label>Asignatura<select {...field('subject_id')}>{subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
          <label>Periodo<select {...field('period_id')}>{periods.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
        </div>
      )}
      <div className="form-row">
        <label>Cuatrimestre<input type="number" min="1" max="12" {...field('cuatrimestre')} /></label>
        <label>Docente
          <select {...field('teacher_id')}>
            {teachers.length === 0 && <option value="">Sin docentes activos</option>}
            {teachers.map((t) => <option key={t.id} value={t.id}>{t.full_name}</option>)}
          </select>
        </label>
      </div>
    </Modal>
  )
}
