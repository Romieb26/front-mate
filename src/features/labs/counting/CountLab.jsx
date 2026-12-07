import { useEffect, useState } from 'react'
import LabHeader from '../components/LabHeader'
import LabHelp from '../components/LabHelp'
import { startValue } from '../shared/startValue'

export default function CountLab({ onBack, session }) {
  const [n, setN] = useState(startValue(session, '5')),
    [r, setR] = useState(startValue(session, '3')),
    [kind, setKind] = useState('Combinación'),
    [show, setShow] = useState(false)
  useEffect(() => {
    session?.onState({ kind, n, r })
  }, [kind, n, r])
  const fact = (x) => {
    let z = 1
    for (let i = 2; i <= x; i++) z *= i
    return z
  }
  const N = Number(n),
    R = Number(r),
    valid = Number.isInteger(N) && Number.isInteger(R) && N >= 0 && R >= 0 && R <= N && N <= 170
  const result = valid ? (kind === 'Permutación' ? fact(N) / fact(N - R) : fact(N) / (fact(R) * fact(N - R))) : null
  const cases =
    valid && N <= 10 && R <= N
      ? (() => {
          const arr = Array.from({ length: N }, (_, i) => i + 1),
            out = []
          const rec = (cur, left) => {
            if (out.length >= 1000) return
            if (cur.length === R) {
              out.push(cur)
              return
            }
            for (let i = 0; i < left.length && out.length < 1000; i++)
              rec([...cur, left[i]], kind === 'Permutación' ? left.filter((_, j) => j !== i) : left.slice(i + 1))
          }
          rec([], arr)
          return out
        })()
      : []
  return (
    <div className="logic-lab">
      <LabHeader
        onBack={onBack}
        kicker="LABORATORIO 07 · CONTEO"
        title="Calculadora de permutaciones y combinaciones"
        description="Calcula arreglos posibles y genera casos cuando el tamaño permite mostrarlos."
      />
      <div className="logic-workspace set-workspace">
        <section className="panel logic-editor">
          <div className="panel-head">
            <div>
              <h3>1. Parámetros</h3>
              <p>Define el total de elementos y los que seleccionarás.</p>
            </div>
            <span className="logic-step">DATOS</span>
          </div>
          <label className="logic-label">Tipo de conteo</label>
          <select
            className="logic-expression-input"
            value={kind}
            onChange={(e) => {
              setKind(e.target.value)
              setShow(false)
              session?.onEvent('operacion', { op: 'cambiar_tipo', tipo: e.target.value })
            }}
          >
            <option>Permutación</option>
            <option>Combinación</option>
          </select>
          <label className="logic-label">Total de elementos (n)</label>
          <input
            className="logic-expression-input"
            type="number"
            min="0"
            max="170"
            value={n}
            onChange={(e) => {
              setN(e.target.value)
              setShow(false)
            }}
          />
          <label className="logic-label">Elementos seleccionados (r)</label>
          <input
            className="logic-expression-input"
            type="number"
            min="0"
            value={r}
            onChange={(e) => {
              setR(e.target.value)
              setShow(false)
            }}
          />
          <p className="helper-note">
            {kind === 'Permutación'
              ? 'El orden importa. Fórmula: n! / (n − r)!'
              : 'El orden no importa. Fórmula: n! / [r!(n − r)!]'}
          </p>
          {!valid && <div className="logic-message error-message">Usa enteros: 0 ≤ r ≤ n ≤ 170.</div>}
        </section>
        <section className="panel logic-result">
          <div className="panel-head">
            <div>
              <h3>2. Resultado</h3>
              <p>Valor calculado a partir de la fórmula.</p>
            </div>
            <span className="logic-step">CÁLCULO</span>
          </div>
          {valid ? (
            <>
              <div className="metric-card">
                <span>{kind}</span>
                <strong>{result.toLocaleString('es-MX', { maximumFractionDigits: 0 })}</strong>
                <small>{kind === 'Permutación' ? `P(${N}, ${R})` : `C(${N}, ${R})`}</small>
              </div>
              <div className="relation-preview">
                <b>Desarrollo</b>
                <span>n! = {fact(N).toLocaleString('es-MX')}</span>
                <span>r! = {fact(R).toLocaleString('es-MX')}</span>
                <span>(n − r)! = {fact(N - R).toLocaleString('es-MX')}</span>
              </div>
              <button
                className="outline-btn"
                onClick={() => {
                  setShow(!show)
                  if (!show)
                    session?.onEvent('ejecucion', { op: 'generar_casos', tipo: kind, n: Number(n), r: Number(r) })
                }}
                disabled={N > 10}
              >
                {' '}
                {show ? 'Ocultar' : 'Generar'} casos {N > 10 ? '(disponible para n ≤ 10)' : ''}
              </button>
              {show && (
                <div className="case-list">
                  {cases.slice(0, 100).map((c, i) => (
                    <span key={i}>{c.join(kind === 'Permutación' ? ' → ' : ' , ')}</span>
                  ))}
                  {cases.length > 100 && <small>Se muestran los primeros 100 de {cases.length} casos.</small>}
                </div>
              )}
            </>
          ) : (
            <p className="helper-note">Introduce parámetros válidos para calcular el resultado.</p>
          )}
        </section>
      </div>
      <LabHelp
        title="Interpretación"
        items={[
          'Permutación: cada orden diferente cuenta como un caso distinto.',
          'Combinación: los mismos elementos en distinto orden cuentan una sola vez.',
        ]}
      />
    </div>
  )
}
