// Capa de acceso a datos de la administración de cuentas.
// Asignaturas, periodos y grupos viven en features/academic.
import { api } from '../../shared/api/client'

export const adminApi = {
  listUsers: () => api.get('/users?limit=500'),
  createUser: (body) => api.post('/users', body),
  updateUser: (id, body) => api.patch(`/users/${id}`, body),
  deactivateUser: (id) => api.del(`/users/${id}`),
  getSettings: () => api.get('/settings'),
  updateSettings: (body) => api.patch('/settings', body),
}
