// Capa de acceso a datos del docente.
import { api } from '../../shared/api/client'

export const teacherApi = {
  listGroups: () => api.get('/groups'),
  listAssignments: () => api.get('/assignments'),
  listGroupStudents: (groupId) => api.get(`/groups/${groupId}/students`),
  getGroupMetrics: (groupId) => api.get(`/metrics/groups/${groupId}`),
  getStudentMetrics: (studentId) => api.get(`/metrics/students/${studentId}`),
  listStudentEvents: (studentId, limit = 60) => api.get(`/events?student_id=${studentId}&limit=${limit}`),
  createPractice: (body) => api.post('/practices', body),
  assignPractice: (practiceId, body) => api.post(`/practices/${practiceId}/assignments`, body),
}
