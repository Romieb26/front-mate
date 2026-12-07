import { useRef, useState } from 'react'
import { flushEvents, logEvent } from '../../shared/events/eventQueue'
import { attemptsApi } from './attemptsApi'

const EDIT_EVENT_INTERVAL_MS = 5000

/**
 * Práctica en curso del estudiante: intento, comprobación, envío y eventos de interacción.
 * La calificación la hace el servidor; el navegador solo envía lo que hay en el laboratorio.
 *
 * notify(msg) · onStarted(labKey) · onLeft() · onSubmitted(): avisan a la pantalla que la usa.
 * `labSession` es lo que reciben los laboratorios (`onState`, `onEvent`); es null sin práctica.
 */
export function usePracticeSession({ notify, onStarted, onLeft, onSubmitted }) {
  const [session, setSession] = useState(null)
  const snapshot = useRef(null) // última respuesta escrita en el laboratorio
  const lastEditEvent = useRef(0)

  const patch = (changes) => setSession((s) => ({ ...s, ...changes }))

  const start = async (task, activity) => {
    try {
      const attempt = await attemptsApi.start(task.id, activity.id)
      if (!attempt.task_key) {
        notify('Esta actividad no tiene evaluación automática')
        return
      }
      const next = {
        attemptId: attempt.id,
        attemptNumber: attempt.attempt_number,
        maxAttempts: task.attempts,
        maxScore: attempt.max_score,
        labKey: activity.lab_key,
        activityTitle: activity.title,
        practiceTitle: task.title,
        taskText: attempt.task_text,
        errors: attempt.errors,
        feedback: '',
        fbOk: false,
        result: null,
        busy: false,
      }
      snapshot.current = null
      lastEditEvent.current = 0
      setSession(next)
      onStarted(activity.lab_key)
      logEvent(next, 'sesion_inicio', { origen: 'web', modo: 'practica', attempt_number: attempt.attempt_number })
    } catch (e) {
      notify(e.message)
    }
  }

  const verify = async () => {
    if (session.busy) return
    patch({ busy: true })
    try {
      const r = await attemptsApi.check(session.attemptId, snapshot.current || {})
      patch({ feedback: r.message, fbOk: r.ok, errors: r.errors, busy: false })
    } catch (e) {
      notify(e.message)
      patch({ busy: false })
    }
  }

  const submit = async () => {
    patch({ busy: true })
    try {
      await flushEvents()
      const res = await attemptsApi.submit(session.attemptId, snapshot.current || {})
      await onSubmitted?.()
      patch({ result: res, feedback: res.result?.message || '', fbOk: !!res.result?.verified, busy: false })
    } catch (e) {
      notify(e.message)
      patch({ busy: false })
    }
  }

  const leave = () => {
    logEvent(session, 'sesion_fin', { origen: 'web', modo: 'practica', submitted: !!session?.result })
    flushEvents()
    setSession(null)
    onLeft()
  }

  const labSession = session
    ? {
        blankStart: true, // la práctica calificada arranca con el laboratorio vacío
        onState: (snap) => {
          const first = snapshot.current === null
          snapshot.current = snap
          const now = Date.now()
          if (!first && now - lastEditEvent.current > EDIT_EVENT_INTERVAL_MS) {
            lastEditEvent.current = now
            logEvent(session, 'operacion', { op: 'edicion', ...snap })
          }
        },
        onEvent: (type, payload) => logEvent(session, type, payload),
      }
    : null

  return { session, labSession, start, verify, submit, leave }
}
