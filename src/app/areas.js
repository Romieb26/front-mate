// Qué espacio de trabajo corresponde a cada rol de la API: menú, página inicial y componente.
import AdminArea from '../features/admin/AdminArea'
import { adminNav, ADMIN_HOME } from '../features/admin/nav'
import TeacherArea from '../features/teacher/TeacherArea'
import { teacherNav, TEACHER_HOME } from '../features/teacher/nav'
import StudentArea from '../features/student/StudentArea'
import { studentNav, STUDENT_HOME } from '../features/student/nav'

export const AREAS = {
  admin: { nav: adminNav, home: ADMIN_HOME, Component: AdminArea },
  docente: { nav: teacherNav, home: TEACHER_HOME, Component: TeacherArea },
  estudiante: { nav: studentNav, home: STUDENT_HOME, Component: StudentArea },
}
