import { LayoutDashboard, Users, GraduationCap, BookOpen, ChartNoAxesCombined, Settings } from 'lucide-react'

// El texto de cada opción identifica la página (ver AdminArea).
export const adminNav = [
  { label: 'Resumen', icon: LayoutDashboard },
  { label: 'Gestión de cuentas', icon: Users },
  { label: 'Docentes y estudiantes', icon: GraduationCap },
  { label: 'Asignaturas, periodos y grupos', icon: BookOpen },
  { label: 'Métricas por periodo', icon: ChartNoAxesCombined },
  { label: 'Configuración general', icon: Settings },
]
export const ADMIN_HOME = 'Resumen'
