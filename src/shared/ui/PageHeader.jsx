/** Encabezado de página: título, descripción y (opcional) acciones a la derecha. */
export default function PageHeader({ title, subtitle, children }) {
  return (
    <div className="welcome-row">
      <div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
      {children}
    </div>
  )
}
