const OPTIONS = [
  'Recibir alertas de prácticas pendientes',
  'Notificar cuando un estudiante esté en riesgo',
  'Mostrar métricas de todos mis grupos',
]

export default function TeacherSettingsPage() {
  return (
    <section className="panel settings">
      <h2>Configuración del panel</h2>
      <p>Preferencias de notificaciones y seguimiento académico.</p>
      {OPTIONS.map((text) => (
        <label key={text}>
          <span>{text}</span>
          <input type="checkbox" defaultChecked />
        </label>
      ))}
    </section>
  )
}
