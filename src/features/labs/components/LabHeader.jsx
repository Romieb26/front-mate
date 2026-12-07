export default function LabHeader({ onBack, kicker, title, description }) {
  return (
    <div className="logic-lab-heading">
      <button className="outline-btn" onClick={onBack}>
        ← Volver a laboratorios
      </button>
      <span className="lab-kicker">{kicker}</span>
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  )
}
