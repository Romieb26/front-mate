import { Download } from 'lucide-react'
import PageHeader from '../../../shared/ui/PageHeader'
import { downloadCsv } from '../../../shared/utils/csv'
import MetricCard, { MetricGrid } from '../../../shared/ui/MetricCard'
import StudentActivityTable from '../components/StudentActivityTable'

function exportReport(tasks, notify) {
  if (tasks.length === 0) {
    notify('Aún no tienes prácticas para exportar')
    return
  }
  downloadCsv(
    'mis-resultados.csv',
    [
      'Práctica',
      'Laboratorio',
      'Fecha límite',
      'Intentos usados',
      'Intentos permitidos',
      'Estado',
      'Calificación (sobre 10)',
    ],
    tasks.map((t) => [t.title, t.topic, t.due, t.used, t.attempts, t.status, t.score]),
  )
}

export default function StudentResultsPage({ tasks, stats, notify }) {
  return (
    <>
      <PageHeader
        title="Mis actividades y resultados"
        subtitle="Consulta tus entregas, calificaciones e intentos realizados."
      >
        <button className="outline-btn" onClick={() => exportReport(tasks, notify)}>
          <Download size={16} /> Descargar reporte
        </button>
      </PageHeader>
      <section className="panel">
        <StudentActivityTable tasks={tasks} />
      </section>
      <MetricGrid lower>
        <MetricCard label="Actividades entregadas" value={stats.done} sub="En el periodo actual" />
        <MetricCard label="Intentos realizados" value={stats.attempts} sub="En todas las prácticas" />
        <MetricCard label="Promedio de calificación" value={stats.average} sub="Sobre 10 puntos" />
        <MetricCard label="Actividades pendientes" value={stats.pending} sub="Por completar" />
      </MetricGrid>
    </>
  )
}
