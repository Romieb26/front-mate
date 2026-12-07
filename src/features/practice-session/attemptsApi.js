// Rutas de intentos: el servidor crea el intento, comprueba la respuesta y califica.
import { api } from '../../shared/api/client'

export const attemptsApi = {
  start: (assignmentId, activityId) =>
    api.post('/attempts/start', { assignment_id: assignmentId, activity_id: activityId }),
  check: (attemptId, answer) => api.post(`/attempts/${attemptId}/check`, { answer }),
  submit: (attemptId, answer) => api.post(`/attempts/${attemptId}/submit`, { answer }),
}
