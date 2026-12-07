import { useEffect, useState } from 'react'
import { BookOpen, CircleCheck, GraduationCap, Users } from 'lucide-react'
import { LAB_LABEL } from '../../config/constants'
import { fmtPct, fmtScore10 } from '../../shared/utils/format'
import PageHeader from '../../shared/ui/PageHeader'
import PanelHead from '../../shared/ui/PanelHead'
import MetricCard, { MetricGrid } from '../../shared/ui/MetricCard'
import { metricsApi } from './metricsApi'

/**
 * Vista agregada por periodo (protocolo, sección 8). La usan el administrador (todos los grupos)
 * y el docente (solo los suyos): el servidor ya filtra según el rol.
 */
export default function PeriodMetricsPage({ onError }) {
  const [periods, setPeriods] = useState(null) // null = cargando
  const [periodId, setPeriodId] = useState('')
  const [metrics, setMetrics] = useState(null)

  useEffect(() => {
    metricsApi
      .listPeriods()
      .then((list) => {
        setPeriods(list)
        if (list.length) setPeriodId(String(list[0].id)) // el más reciente
      })
      .catch(onError)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!periodId) return
    setMetrics(null)
    metricsApi.getPeriod(periodId).then(setMetrics).catch(onError)
  }, [periodId]) // eslint-disable-line react-hooks/exhaustive-deps

  if (periods && periods.length === 0) {
    return (
      <>
        <PageHeader
          title="Métricas por periodo"
          subtitle="Indicadores consolidados de todos los grupos de un periodo."
        />
        <section className="panel">
          <div className="empty">
            No hay periodos activos. El administrador puede registrarlos en «Asignaturas, periodos y grupos».
          </div>
        </section>
      </>
    )
  }

  return (
    <>
      <PageHeader title="Métricas por periodo" subtitle="Indicadores consolidados de todos los grupos de un periodo.">
        <select value={periodId} onChange={(e) => setPeriodId(e.target.value)} aria-label="Periodo">
          {(periods || []).map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </PageHeader>

      {!metrics ? (
        <section className="panel">
          <div className="empty">Cargando métricas…</div>
        </section>
      ) : (
        <>
          <MetricGrid>
            <MetricCard
              icon={BookOpen}
              tone="blue"
              label="Grupos"
              value={metrics.groups_count}
              sub="Activos en el periodo"
            />
            <MetricCard
              icon={Users}
              tone="green"
              label="Estudiantes"
              value={metrics.students_count}
              sub="Inscritos en esos grupos"
            />
            <MetricCard
              icon={GraduationCap}
              tone="purple"
              label="Promedio"
              value={fmtScore10(metrics.stats.avg_score_pct)}
              sub="Sobre 10 puntos (intentos enviados)"
            />
            <MetricCard
              icon={CircleCheck}
              tone="red"
              label="Progreso"
              value={fmtPct(metrics.progress_pct)}
              sub="Actividades completadas del total"
            />
          </MetricGrid>

          <section className="panel">
            <PanelHead title="Grupos del periodo" subtitle="Desempeño de cada grupo" />
            {metrics.groups.length === 0 ? (
              <div className="empty">Este periodo no tiene grupos activos.</div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>GRUPO</th>
                      <th>ESTUDIANTES</th>
                      <th>INTENTOS</th>
                      <th>PROMEDIO</th>
                      <th>ÉXITO</th>
                      <th>PROGRESO</th>
                    </tr>
                  </thead>
                  <tbody>
                    {metrics.groups.map((g) => (
                      <tr key={g.group_id}>
                        <td>
                          <b>{g.group_name}</b>
                        </td>
                        <td>{g.students_count}</td>
                        <td>{g.stats.attempts_total}</td>
                        <td>{fmtScore10(g.stats.avg_score_pct)}</td>
                        <td>{fmtPct(g.stats.success_rate_pct)}</td>
                        <td>
                          {fmtPct(g.progress_pct)}
                          <div className="mini-progress">
                            <i style={{ width: (g.progress_pct || 0) + '%' }} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="panel">
            <PanelHead title="Por laboratorio" subtitle="Promedio de los intentos enviados en cada laboratorio" />
            {metrics.by_lab.length === 0 ? (
              <div className="empty">Aún no hay intentos en este periodo.</div>
            ) : (
              metrics.by_lab.map((l) => (
                <div className="bar-row" key={l.lab_key}>
                  <div>
                    <span>{LAB_LABEL[l.lab_key] || l.lab_key}</span>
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
        </>
      )}
    </>
  )
}
