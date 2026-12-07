import Modal from '../../../shared/ui/Modal'
import { useForm } from '../../../shared/hooks/useForm'
import { GRADED_LABELS } from '../../../config/constants'
import { newPractice } from '../teacherModel'

/** Formulario para crear una práctica y asignarla a un grupo. onSubmit(values) → true/false. */
export default function PracticeFormModal({ groups, onSubmit, onClose }) {
  const { field, busy, submit } = useForm(newPractice())
  return (
    <Modal
      title="Crear y asignar nueva práctica"
      subtitle="Completa los datos para publicar la actividad."
      submitLabel="Publicar práctica"
      busy={busy}
      onClose={onClose}
      onSubmit={() => submit(onSubmit, onClose)}
    >
      <label>
        Título de la práctica
        <input {...field('title')} placeholder="Ej. Práctica 1. Lógica proposicional" />
      </label>
      <div className="form-row">
        <label>
          Área o laboratorio
          <select {...field('topic')}>
            {GRADED_LABELS.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </label>
        <label>
          Grupo asignado
          <select {...field('group')}>
            {groups.map((g) => (
              <option key={g.id}>{g.label}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="form-row">
        <label>
          Fecha límite
          <input type="date" {...field('due')} />
        </label>
        <label>
          Intentos permitidos
          <select {...field('attempts')}>
            {[1, 2, 3, 5].map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? 'intento' : 'intentos'}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label>
        Instrucciones
        <textarea {...field('description')} placeholder="Escribe las indicaciones para tus estudiantes..." />
      </label>
    </Modal>
  )
}
