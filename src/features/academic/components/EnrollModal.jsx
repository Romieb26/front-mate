import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import Modal from '../../../shared/ui/Modal'

export default function EnrollModal({ group, students, loadEnrolledIds, onSave, onClose }) {
  const [original, setOriginal] = useState(null) // null = cargando
  const [selected, setSelected] = useState([])
  const [query, setQuery] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let alive = true
    loadEnrolledIds(group).then((ids) => { if (alive) { setOriginal(ids); setSelected(ids) } }).catch(() => alive && onClose())
    return () => { alive = false }
  }, [group.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = (id, on) => setSelected((s) => (on ? [...s, id] : s.filter((x) => x !== id)))
  const visible = students.filter((s) => `${s.full_name} ${s.email}`.toLowerCase().includes(query.toLowerCase()))

  const save = async () => {
    setBusy(true)
    const ok = await onSave(group, selected, original)
    setBusy(false)
    if (ok) onClose()
  }

  return (
    <Modal title={`Estudiantes de ${group.name}`} subtitle={original ? `${selected.length} seleccionados` : 'Cargando…'} onClose={onClose} onSubmit={save} busy={busy || original === null}>
      <div className="search" style={{ marginBottom: 10 }}>
        <Search size={17} />
        <input placeholder="Buscar estudiante..." value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <div className="enroll-list">
        {visible.map((s) => (
          <label key={s.id}>
            <input type="checkbox" checked={selected.includes(s.id)} onChange={(e) => toggle(s.id, e.target.checked)} />
            <span><b>{s.full_name}</b><small>{s.email}</small></span>
          </label>
        ))}
        {students.length === 0 && <div className="empty">No hay estudiantes. Crea cuentas con rol Estudiante en «Gestión de cuentas».</div>}
      </div>
    </Modal>
  )
}
