import { CircleAlert, ClipboardList, Clock3, Plus, Target, Users } from 'lucide-react'
import PageHeader from '../../../shared/ui/PageHeader'
import PanelHead from '../../../shared/ui/PanelHead'
import MetricCard, { MetricGrid } from '../../../shared/ui/MetricCard'
import Alert from '../../../shared/ui/Alert'
import GroupSelect from '../components/GroupSelect'
import PracticeTable from '../components/PracticeTable'

export default function TeacherSummaryPage({ groups, students, practices, stats, group, setGroup, onCreate }) {
  return (
    <>
      <PageHeader title="Resumen de tu actividad" subtitle="Consulta el desempeño y avance de tus grupos.">
        <GroupSelect groups={groups} value={group} onChange={setGroup} />
      </PageHeader>

      <MetricGrid>
        <MetricCard
          icon={Users}
          tone="blue"
          label="Estudiantes inscritos"
          value={students.length}
          sub={`En ${groups.length} grupos activos`}
        />
        <MetricCard
          icon={Target}
          tone="green"
          label="Promedio general"
          value={stats.average === null ? '—' : stats.average.toFixed(1)}
          sub="Calculado con intentos enviados"
        />
        <MetricCard
          icon={ClipboardList}
          tone="purple"
          label="Prácticas activas"
          value={practices.length}
          sub="Asignadas a tus grupos"
        />
        <MetricCard
          icon={CircleAlert}
          tone="red"
          label="Alumnos en riesgo"
          value={stats.atRisk}
          sub="Promedio menor a 6"
        />
      </MetricGrid>

      <div className="two-col">
        <section className="panel">
          <PanelHead title="Distribución de calificaciones" subtitle="Desempeño de estudiantes por rango">
            <button className="text-btn">Ver detalle</button>
          </PanelHead>
          {stats.distribution.map(([label, count, color]) => (
            <div className="bar-row" key={label}>
              <div>
                <span>{label}</span>
                <b>{count} alumnos</b>
              </div>
              <div className="bar">
                <i style={{ width: (count / Math.max(students.length, 1)) * 100 + '%', background: color }} />
              </div>
            </div>
          ))}
        </section>

        <section className="panel">
          <PanelHead title="Alertas y atención específica" subtitle="Alumnos que requieren seguimiento">
            <span className="count-pill">{[stats.low, stats.pending].filter(Boolean).length} alertas</span>
          </PanelHead>
          <Alert tone="danger" icon={<CircleAlert size={17} />} title="Rendimiento bajo">
            {stats.low} alumnos con promedio menor a 7
          </Alert>
          <Alert tone="warning" icon={<Clock3 size={17} />} title="Prácticas pendientes">
            {stats.pending} alumnos con actividades sin completar
          </Alert>
          <div className="attention-list">
            <b>Estudiantes prioritarios</b>
            {stats.priority.map((s) => (
              <div key={s.id}>
                <span>{s.name}</span>
                <b>{s.score.toFixed(1)}</b>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="panel">
        <PanelHead title="Progreso de prácticas y actividades" subtitle="Seguimiento de entregas de tus grupos">
          <button className="primary-btn" onClick={onCreate}>
            <Plus size={16} /> Crear práctica
          </button>
        </PanelHead>
        <PracticeTable items={practices} />
      </section>
    </>
  )
}
