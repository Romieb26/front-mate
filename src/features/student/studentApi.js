// Capa de acceso a datos del estudiante.
import { api } from '../../shared/api/client'

export const studentApi = {
  listAssignments: () => api.get('/assignments'),
  listAttempts: () => api.get('/attempts?limit=500'),
  getMetrics: (studentId) => api.get(`/metrics/students/${studentId}`),
  listGroups: () => api.get('/groups'),
}
