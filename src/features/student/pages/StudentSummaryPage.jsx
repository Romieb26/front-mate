import { CheckCircle2, ClipboardList, Clock3, Target, TrendingUp } from 'lucide-react'
import PageHeader from '../../../shared/ui/PageHeader'
import PanelHead from '../../../shared/ui/PanelHead'
import MetricCard, { MetricGrid } from '../../../shared/ui/MetricCard'
import Alert from '../../../shared/ui/Alert'
import StudentActivityTable from '../components/StudentActivityTable'

export default function StudentSummaryPage({ user, groups, tasks, stats, setPage }) {
  const firstName = user.full_name.split(' ')[0]
  return (
    <>
      <PageHeader
        title={`¡Hola, ${firstName}! Este es tu espacio de aprendizaje.`}
        subtitle="Consulta tus actividades, entra a los laboratorios y revisa cuánto has avanzado."
      >
        <span className="count-pill">{groups.map((g) => g.label).join(', ') || 'Sin grupo'}</span>
      </PageHeader>

      <MetricGrid>
        <MetricCard
          icon={ClipboardList}
          tone="blue"
          label="Prácticas pendientes"
          value={stats.pending}
          sub="Actividades por completar"
        />
        <MetricCard
          icon={CheckCircle2}
          tone="green"
          label="Prácticas completadas"
          value={stats.done}
          sub={`De ${tasks.length} asignadas`}
        />
        <MetricCard icon={Target} tone="purple" label="Promedio actual" value={stats.average} sub="Sobre 10 puntos" />
        <MetricCard
          icon={TrendingUp}
          tone="red"
          label="Avance del periodo"
          value={`${stats.progress}%`}
          sub="Actividades enviadas del total"
        />
      </MetricGrid>

      <div className="two-col">
        <section className="panel">
          <PanelHead title="Próximas entregas" subtitle="Organiza tus actividades pendientes">
            <button className="text-btn" onClick={() => setPage('Prácticas asignadas')}>
              Ver todas
            </button>
          </PanelHead>
          {tasks
            .filter((t) => t.status === 'Pendiente')
            .map((t) => (
              <div className="student-task-row" key={t.id}>
                <div className="task-icon">
                  <ClipboardList size={17} />
                </div>
                <div className="task-info">
                  <b>{t.title}</b>
                  <small>Fecha límite: {t.due}</small>
                </div>
                <span className="status pending-status">Pendiente</span>
              </div>
            ))}
        </section>

        <section className="panel">
          <PanelHead title="Mi progreso" subtitle="Actividades completadas del periodo" />
          <div className="big-progress">
            <strong>{stats.progress}%</strong>
            <div className="bar">
              <i style={{ width: stats.progress + '%' }} />
            </div>
            <small>
              Has completado {stats.done} de {tasks.length} prácticas asignadas.
            </small>
          </div>
          <Alert icon={<Clock3 size={17} />} title="Recuerda tus entregas">
            Tienes {stats.pending} prácticas pendientes.
          </Alert>
        </section>
      </div>

      <section className="panel">
        <PanelHead title="Actividad reciente" subtitle="Tus últimas entregas y resultados">
          <button className="text-btn" onClick={() => setPage('Actividades y resultados')}>
            Consultar resultados
          </button>
        </PanelHead>
        <StudentActivityTable tasks={tasks} />
      </section>
    </>
  )
}
