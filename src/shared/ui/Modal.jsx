import { useEffect } from 'react'
import { X } from 'lucide-react'

export default function Modal({ title, subtitle, onClose, onSubmit, submitLabel = 'Guardar', busy = false, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <div>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Cerrar">
            <X />
          </button>
        </div>
        {children}
        <div className="modal-actions">
          <button className="outline-btn" onClick={onClose}>
            Cancelar
          </button>
          <button className="primary-btn" onClick={onSubmit} disabled={busy}>
            {busy ? 'Guardando…' : submitLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
