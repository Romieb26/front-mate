import { CalendarDays, Eye, Target } from 'lucide-react'
import PageHeader from '../../../shared/ui/PageHeader'

export default function StudentPracticesPage({ tasks, onStart, notify }) {
  const open = (task) => {
    if (task.status === 'Completada') {
      notify('Esta práctica ya fue entregada.')
      return
    }
    const activity = task.activities.find((x) => !x.ok && (x.open || x.used < task.attempts))
    if (!activity) {
      notify('No tienes intentos disponibles en esta práctica')
      return
    }
    onStart(task, activity)
  }

  return (
    <>
      <PageHeader
        title="Mis prácticas"
        subtitle="Revisa las indicaciones y el estado de cada práctica asignada por tu docente."
      />
      <div className="practice-grid">
        {tasks.map((t) => {
          const done = t.status === 'Completada'
          return (
            <div className="practice-card" key={t.id}>
              <div className="practice-top">
                <span className="tag">{t.topic}</span>
                <span className={'status ' + (done ? 'done-status' : 'pending-status')}>{t.status}</span>
              </div>
              <h3>{t.title}</h3>
              <p>
                <CalendarDays size={14} /> Fecha límite: {t.due}
              </p>
              <p>
                <Target size={14} /> Intentos permitidos: {t.attempts}
              </p>
              <div className="progress-label">
                <span>{done ? 'Calificación' : 'Estado de entrega'}</span>
                <b>{done ? t.score + '/10' : 'Por realizar'}</b>
              </div>
              <button className="primary-btn" onClick={() => open(t)}>
                {done ? 'Ver retroalimentación' : 'Comenzar práctica'} <Eye size={14} />
              </button>
            </div>
          )
        })}
      </div>
    </>
  )
}
