import { useEffect, useState } from 'react'
import { Activity, Clock3, MousePointerClick, TrendingUp } from 'lucide-react'
import { fmtDateTime, fmtDuration, fmtPct, fmtScore10 } from '../../../shared/utils/format'
import PageHeader from '../../../shared/ui/PageHeader'
import PanelHead from '../../../shared/ui/PanelHead'
import MetricCard, { MetricGrid } from '../../../shared/ui/MetricCard'
import { teacherApi } from '../teacherApi'
import { eventDetail, eventLabel, labLabel } from '../eventLabels'

/** Detalle individual (RF-08): actividad, tiempo, intentos, puntuaciones y progreso de un estudiante. */
export default function TeacherStudentDetailPage({ student, onBack, onError }) {
  const [data, setData] = useState(null) // { metrics, events }

  useEffect(() => {
    setData(null)
    Promise.all([teacherApi.getStudentMetrics(student.id), teacherApi.listStudentEvents(student.id)])
      .then(([metrics, events]) => setData({ metrics, events }))
      .catch(onError)
  }, [student.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const m = data?.metrics

  return (
    <>
      <PageHeader title={student.name} subtitle={`${student.email} · ${student.group}`}>
        <button className="outline-btn" onClick={onBack}>
          ← Volver
        </button>
      </PageHeader>

      {!m ? (
        <section className="panel">
          <div className="empty">Cargando información del estudiante…</div>
        </section>
      ) : (
        <>
          <MetricGrid>
            <MetricCard
              icon={Activity}
              tone="blue"
              label="Intentos"
              value={m.stats.attempts_total}
              sub={`${m.stats.submitted} enviados · ${m.stats.total_errors} errores`}
            />
            <MetricCard
              icon={TrendingUp}
              tone="green"
              label="Promedio"
              value={fmtScore10(m.stats.avg_score_pct)}
              sub={`Éxito: ${fmtPct(m.stats.success_rate_pct)}`}
            />
            <MetricCard
              icon={MousePointerClick}
              tone="purple"
              label="Progreso"
              value={fmtPct(m.progress_pct)}
              sub={`${m.activities_completed} de ${m.activities_expected} actividades`}
            />
            <MetricCard
              icon={Clock3}
              tone="red"
              label="Tiempo en laboratorios"
              value={fmtDuration(m.session_time_seconds)}
              sub={`${m.sessions} ${m.sessions === 1 ? 'sesión' : 'sesiones'}`}
            />
          </MetricGrid>

          <div className="two-col">
            <section className="panel">
              <PanelHead title="Uso de la plataforma" subtitle="Calculado a partir de eventos reales" />
              <div className="attention-list">
                <div>
                  <span>Accesos a la plataforma</span>
                  <b>{m.accesos}</b>
                </div>
                <div>
                  <span>Interacciones en laboratorios</span>
                  <b>{m.interactions}</b>
                </div>
                <div>
                  <span>Tiempo promedio por intento</span>
                  <b>{fmtDuration(m.stats.avg_time_seconds)}</b>
                </div>
                <div>
                  <span>Última actividad</span>
                  <b>{fmtDateTime(m.last_activity_at)}</b>
                </div>
              </div>
            </section>

            <section className="panel">
              <PanelHead title="Por laboratorio" subtitle="Promedio de los intentos enviados" />
              {m.by_lab.length === 0 ? (
                <div className="empty">Aún no hay intentos.</div>
              ) : (
                m.by_lab.map((l) => (
                  <div className="bar-row" key={l.lab_key}>
                    <div>
                      <span>{labLabel(l.lab_key)}</span>
                      <b>
                        {fmtScore10(l.avg_score_pct)} / 10 · {l.attempts} {l.attempts === 1 ? 'intento' : 'intentos'}
                      </b>
                    </div>
                    <div className="bar">
                      <i style={{ width: (l.avg_score_pct || 0) + '%', background: '#3a8be9' }} />
                    </div>
                  </div>
                ))
              )}
            </section>
          </div>

          <section className="panel">
            <PanelHead title="Actividad reciente" subtitle="Últimos eventos registrados (los más nuevos primero)" />
            {data.events.length === 0 ? (
              <div className="empty">Este estudiante aún no tiene actividad registrada.</div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>FECHA</th>
                      <th>EVENTO</th>
                      <th>LABORATORIO</th>
                      <th>DETALLE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.events.map((e) => (
                      <tr key={e.id}>
                        <td>{fmtDateTime(e.occurred_at || e.created_at)}</td>
                        <td>
                          <b>{eventLabel(e.event_type)}</b>
                        </td>
                        <td>{labLabel(e.lab_key)}</td>
                        <td>{eventDetail(e) || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </>
  )
}
