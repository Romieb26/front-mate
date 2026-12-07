import { LayoutDashboard, Users, ClipboardList, ChartNoAxesCombined, CalendarRange, Settings } from 'lucide-react'

// El texto de cada opción identifica la página (ver TeacherArea).
export const teacherNav = [
  { label: 'Resumen y métricas', icon: LayoutDashboard },
  { label: 'Grupos y estudiantes', icon: Users },
  { label: 'Prácticas y tareas', icon: ClipboardList },
  { label: 'Resultados e intentos', icon: ChartNoAxesCombined },
  { label: 'Métricas por periodo', icon: CalendarRange },
  { label: 'Configuración', icon: Settings },
]
export const TEACHER_HOME = 'Resumen y métricas'
