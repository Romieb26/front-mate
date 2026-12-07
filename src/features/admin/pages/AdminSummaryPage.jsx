import { BookOpen, CircleAlert, GraduationCap, KeyRound, Settings, Users } from 'lucide-react'
import PageHeader from '../../../shared/ui/PageHeader'
import PanelHead from '../../../shared/ui/PanelHead'
import MetricCard, { MetricGrid } from '../../../shared/ui/MetricCard'
import Alert from '../../../shared/ui/Alert'
import { countActive, periodsLabel } from '../adminModel'

export default function AdminSummaryPage({ accounts, catalog, setPage }) {
  return (
    <>
      <PageHeader
        title="Panel general de administración"
        subtitle="Control de usuarios y organización académica de LIMD."
      >
        <span className="count-pill">Periodo: {periodsLabel(catalog.periods)}</span>
      </PageHeader>

      <MetricGrid>
        <MetricCard
          icon={Users}
          tone="blue"
          label="Cuentas registradas"
          value={accounts.length}
          sub="Usuarios en el sistema"
        />
        <MetricCard
          icon={GraduationCap}
          tone="green"
          label="Docentes"
          value={countActive(accounts, 'Docente')}
          sub="Personal académico activo"
        />
        <MetricCard
          icon={BookOpen}
          tone="purple"
          label="Asignaturas"
          value={catalog.subjects.length}
          sub="Registradas en el sistema"
        />
        <MetricCard
          icon={Users}
          tone="red"
          label="Estudiantes"
          value={countActive(accounts, 'Estudiante')}
          sub="Estudiantes activos"
        />
      </MetricGrid>

      <div className="two-col">
        <section className="panel">
          <PanelHead title="Accesos rápidos" subtitle="Administración de la plataforma" />
          <div className="admin-shortcuts">
            <button onClick={() => setPage('Gestión de cuentas')}>
              <Users />
              Gestionar cuentas
            </button>
            <button onClick={() => setPage('Docentes y estudiantes')}>
              <GraduationCap />
              Directorio académico
            </button>
            <button onClick={() => setPage('Asignaturas, periodos y grupos')}>
              <BookOpen />
              Organización académica
            </button>
            <button onClick={() => setPage('Configuración general')}>
              <Settings />
              Configuración
            </button>
          </div>
        </section>

        <section className="panel">
          <PanelHead title="Estado del sistema" subtitle="Preparación para futuras integraciones">
            <span className="status done-status">Conectado a la API</span>
          </PanelHead>
          <Alert icon={<CircleAlert />} title="Persistencia activa">
            Los datos se guardan en PostgreSQL mediante la API.
          </Alert>
          <Alert icon={<KeyRound />} title="Autenticación con JWT">
            El servidor valida el rol en cada operación.
          </Alert>
        </section>
      </div>
    </>
  )
}
