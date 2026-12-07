import { Pencil, Trash2 } from 'lucide-react'

export function ListRow({ icon, title, subtitle, children }) {
  return (
    <div>
      {icon}
      <span><b>{title}</b><small>{subtitle}</small></span>
      {children}
    </div>
  )
}

export function RowActions({ onEdit, onRemove }) {
  return (
    <>
      <button className="row-action" title="Editar" onClick={onEdit}><Pencil size={16} /></button>
      <button className="row-action" title="Dar de baja" onClick={onRemove}><Trash2 size={16} /></button>
    </>
  )
}
