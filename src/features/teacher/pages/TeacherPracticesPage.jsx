import { CalendarDays, Plus, Users } from 'lucide-react'
import PageHeader from '../../../shared/ui/PageHeader'

export default function TeacherPracticesPage({ practices, onCreate, setPage }) {
  return (
    <>
      <PageHeader title="Catálogo de prácticas y actividades" subtitle="Crea actividades y asígnalas a tus grupos.">
        <button className="primary-btn" onClick={onCreate}>
          <Plus size={16} /> Crear nueva práctica
        </button>
      </PageHeader>
      <div className="practice-grid">
        {practices.map((p) => (
          <div className="practice-card" key={p.id}>
            <div className="practice-top">
              <span className="tag">{p.topic}</span>
              <span className="state">{p.state}</span>
            </div>
            <h3>{p.title}</h3>
            <p>
              <Users size={14} /> {p.group}
            </p>
            <p>
              <CalendarDays size={14} /> Fecha límite: {p.due}
            </p>
            <div className="progress-label">
              <span>Entregas recibidas</span>
              <b>
                {p.done}/{p.assigned}
              </b>
            </div>
            <div className="bar">
              <i style={{ width: (p.assigned ? (p.done / p.assigned) * 100 : 0) + '%' }} />
            </div>
            <button className="text-btn" onClick={() => setPage('Resultados e intentos')}>
              Ver resultados →
            </button>
          </div>
        ))}
      </div>
    </>
  )
}
