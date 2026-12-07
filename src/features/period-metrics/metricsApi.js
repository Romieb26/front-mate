// Capa de acceso a datos de las métricas agregadas.
import { api } from '../../shared/api/client'

export const metricsApi = {
  listPeriods: () => api.get('/periods'),
  getPeriod: (periodId) => api.get(`/metrics/periods/${periodId}`),
}
