import './practice-bar.css'

/** Barra fija con el reto, la comprobación y el resultado calificado por el servidor. */
export default function PracticeBar({ session, onVerify, onSubmit, onLeave }) {
  const { result } = session
  return (
    <div className="panel practice-bar">
      <div className="pb-head">
        <div>
          <small>
            PRÁCTICA EN CURSO · INTENTO {session.attemptNumber} DE {session.maxAttempts}
          </small>
          <h3>
            {session.practiceTitle} — {session.activityTitle}
          </h3>
        </div>
        <span className="count-pill">{session.maxScore} pts</span>
      </div>
      <p>
        <b>Reto:</b> {session.taskText}
      </p>

      {session.feedback && !result && (
        <div className={'logic-message ' + (session.fbOk ? 'success-message' : 'error-message')}>
          {session.feedback}
        </div>
      )}

      {result ? (
        <>
          <div className={'logic-message ' + (result.success ? 'success-message' : 'error-message')}>
            Resultado calificado por el servidor: {result.score} / {result.max_score} puntos ·{' '}
            {result.success ? 'aprobado' : 'no aprobado'} · {result.errors} errores.
            {result.result?.message ? ' ' + result.result.message : ''}
          </div>
          <div className="pb-actions">
            <button className="primary-btn" onClick={onLeave}>
              Volver a mis prácticas
            </button>
          </div>
        </>
      ) : (
        <div className="pb-actions">
          <button className="outline-btn" disabled={session.busy} onClick={onVerify}>
            Comprobar
          </button>
          <button className="primary-btn" disabled={session.busy} onClick={onSubmit}>
            Enviar resultado
          </button>
          <button className="outline-btn" onClick={onLeave}>
            Salir sin enviar
          </button>
        </div>
      )}
    </div>
  )
}
