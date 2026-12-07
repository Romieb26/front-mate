/** Aviso con icono. tone: danger | warning. */
export default function Alert({ tone = 'warning', icon, title, children }) {
  return (
    <div className={'alert ' + tone}>
      {icon}
      <div>
        <b>{title}</b>
        <small>{children}</small>
      </div>
    </div>
  )
}
