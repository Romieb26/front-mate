import PageHeader from '../../../shared/ui/PageHeader'
import PanelHead from '../../../shared/ui/PanelHead'
import MetricCard, { MetricGrid } from '../../../shared/ui/MetricCard'
import { attemptsLeft, bestResult, progressByLab } from '../studentModel'

/** Avance individual calculado con los datos reales del estudiante (prácticas asignadas y métricas del servidor). */
export default function StudentProgressPage({ tasks, stats }) {
  const best = bestResult(tasks)
  const topics = progressByLab(tasks)
  return (
    <>
      <PageHeader title="Mi avance académico" subtitle="Visualiza tu progreso individual durante el periodo." />
      <MetricGrid>
        <MetricCard
          label="Avance total"
          value={`${stats.progress}%`}
          sub={
            stats.activitiesTotal
              ? `${stats.activitiesDone} de ${stats.activitiesTotal} actividades`
              : 'Sin actividades asignadas'
          }
        />
        <MetricCard label="Promedio" value={stats.average} sub="Sobre 10 puntos" />
        <MetricCard
          label="Mejor resultado"
          value={best ? best.value.toFixed(1) : '—'}
          sub={best ? best.title : 'Aún no has enviado ninguna práctica'}
        />
        <MetricCard label="Intentos disponibles" value={attemptsLeft(tasks)} sub="En prácticas pendientes" />
      </MetricGrid>
      <section className="panel">
        <PanelHead title="Progreso por tema" subtitle="Actividades completadas de las que tienes asignadas" />
        {topics.length === 0 ? (
          <div className="empty">Aún no tienes actividades asignadas.</div>
        ) : (
          topics.map((t) => (
            <div className="bar-row" key={t.labKey}>
              <div>
                <span>{t.title}</span>
                <b>
                  {t.done}/{t.total} · {t.pct}%
                </b>
              </div>
              <div className="bar">
                <i style={{ width: t.pct + '%' }} />
              </div>
            </div>
          ))
        )}
      </section>
    </>
  )
}
