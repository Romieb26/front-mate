/** Encabezado de un panel: título, descripción y (opcional) un botón o etiqueta a la derecha. */
export default function PanelHead({ title, subtitle, children }) {
  return (
    <div className="panel-head">
      <div>
        <h3>{title}</h3>
        <p>{subtitle}</p>
      </div>
      {children}
    </div>
  )
}
