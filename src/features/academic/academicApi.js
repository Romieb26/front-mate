// Capa de acceso a datos: único lugar que conoce las rutas del backend para este módulo.
import { api } from '../../shared/api/client'

export const academicApi = {
  listSubjects: () => api.get('/subjects'),
  createSubject: (body) => api.post('/subjects', body),
  updateSubject: (id, body) => api.patch(`/subjects/${id}`, body),

  listPeriods: () => api.get('/periods'),
  createPeriod: (body) => api.post('/periods', body),
  updatePeriod: (id, body) => api.patch(`/periods/${id}`, body),

  listGroups: () => api.get('/groups'),
  createGroup: (body) => api.post('/groups', body),
  updateGroup: (id, body) => api.patch(`/groups/${id}`, body),

  // baja lógica; resource: 'subjects' | 'periods' | 'groups'
  deactivate: (resource, id) => api.del(`/${resource}/${id}`),

  listActiveUsers: (role) => api.get(`/users?role=${role}&active=true&limit=500`),
  listGroupStudents: (groupId) => api.get(`/groups/${groupId}/students`),
  addGroupStudents: (groupId, studentIds) => api.post(`/groups/${groupId}/students`, { student_ids: studentIds }),
  removeGroupStudent: (groupId, studentId) => api.del(`/groups/${groupId}/students/${studentId}`),
}
