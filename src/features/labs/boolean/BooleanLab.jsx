import { useEffect, useState } from 'react'
import LabHeader from '../components/LabHeader'
import LabHelp from '../components/LabHelp'
import { parseLogic, logicVariables, evaluateLogic } from '../shared/logicEngine'
import CircuitPanel from './CircuitPanel'
import { minimizeBoolean } from './minimizeBoolean'
import { startValue } from '../shared/startValue'

export default function BooleanLab({ onBack, session }) {
  const [expr, setExpr] = useState(startValue(session, '(P ∧ Q) ∨ ¬R')),
    [error, setError] = useState(''),
    [ast, setAst] = useState(null),
    [simplify, setSimplify] = useState(false),
    [minimized, setMinimized] = useState('')
  useEffect(() => {
    session?.onState({ expression: expr })
  }, [expr])
  const calculate = () => {
    try {
      const tree = parseLogic(expr)
      const vars = logicVariables(tree)
      if (vars.length > 5) throw Error('Usa máximo cinco variables para generar la tabla.')
      const data = Array.from({ length: 2 ** vars.length }, (_, i) => {
        const values = {}
        vars.forEach((v, j) => {
          values[v] = Boolean(i & (1 << (vars.length - j - 1)))
        })
        return { values, result: evaluateLogic(tree, values) }
      })
      setAst({ tree, vars })
      setMinimized(minimizeBoolean(vars, data))
      setError('')
      setSimplify(false)
      session?.onEvent('ejecucion', { op: 'evaluar', expresion: expr, variables: vars.length })
    } catch (e) {
      setAst(null)
      setError(e.message)
      session?.onEvent('error', { op: 'evaluar', message: e.message })
    }
  }
  const rows = ast
    ? Array.from({ length: 2 ** ast.vars.length }, (_, i) => {
        const vals = {}
        ast.vars.forEach((v, j) => {
          vals[v] = Boolean(i & (1 << (ast.vars.length - j - 1)))
        })
        return { vals, result: evaluateLogic(ast.tree, vals) }
      })
    : []
  const ones = rows.filter((x) => x.result).length,
    zeros = rows.length - ones
  return (
    <div className="logic-lab">
      <LabHeader
        onBack={onBack}
        kicker="LABORATORIO 09 · ÁLGEBRA BOOLEANA"
        title="Analizador de expresiones booleanas"
        description="Evalúa expresiones, genera tablas de verdad, consulta una forma simplificada y observa el circuito de compuertas."
      />
      <div className="logic-workspace set-workspace">
        <section className="panel logic-editor">
          <div className="panel-head">
            <div>
              <h3>1. Expresión booleana</h3>
              <p>Usa P, Q, R y los operadores lógicos.</p>
            </div>
            <span className="logic-step">EDITOR</span>
          </div>
          <label className="logic-label">Expresión</label>
          <input className="logic-expression-input" value={expr} onChange={(e) => setExpr(e.target.value)} />
          <div className="logic-actions">
            {['∧', '∨', '¬', '→', '↔', '(', ')'].map((op) => (
              <button className="outline-btn" key={op} onClick={() => setExpr((v) => v + ` ${op} `)}>
                {op}
              </button>
            ))}
          </div>
          <button className="primary-btn" onClick={calculate}>
            Evaluar expresión
          </button>
          {error && <div className="logic-message error-message">{error}</div>}
          {ast && (
            <div className="relation-preview">
              <b>Clasificación</b>
              <span>
                {ones === rows.length ? 'Tautología' : zeros === rows.length ? 'Contradicción' : 'Contingencia'}
              </span>
              <small>
                {ones} resultados verdaderos · {zeros} falsos
              </small>
            </div>
          )}
        </section>
        <section className="panel logic-result">
          <div className="panel-head">
            <div>
              <h3>2. Tabla de verdad</h3>
              <p>Evaluación para todas las combinaciones.</p>
            </div>
            <span className="logic-step">TABLA</span>
          </div>
          {ast ? (
            <>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      {ast.vars.map((v) => (
                        <th key={v}>{v}</th>
                      ))}
                      <th>Resultado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r, i) => (
                      <tr key={i}>
                        {ast.vars.map((v) => (
                          <td key={v}>{r.vals[v] ? 'V' : 'F'}</td>
                        ))}
                        <td>
                          <b>{r.result ? 'V' : 'F'}</b>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button
                className="outline-btn"
                onClick={() => {
                  setSimplify(!simplify)
                  session?.onEvent('operacion', { op: 'simplificar', mostrar: !simplify })
                }}
              >
                {simplify ? 'Ocultar' : 'Mostrar'} forma canónica equivalente
              </button>
              {simplify && (
                <div className="relation-preview">
                  <b>Forma simplificada (suma de productos)</b>
                  <span>{minimized}</span>
                  <small>
                    Esta forma canónica produce exactamente la misma tabla de verdad que la expresión original.
                  </small>
                </div>
              )}
              <CircuitPanel ast={ast} minimized={minimized} session={session} />
            </>
          ) : (
            <p className="helper-note">Escribe una expresión válida y presiona Evaluar.</p>
          )}
        </section>
      </div>
      <LabHelp
        title="Compuertas lógicas"
        items={[
          'AND (∧): verdadero si ambas entradas son verdaderas.',
          'OR (∨): verdadero si al menos una entrada es verdadera.',
          'NOT (¬): invierte el valor lógico.',
          'XNOR (↔): verdadero si ambas entradas valen lo mismo. En el circuito, A → B se dibuja como ¬A ∨ B.',
          'En el circuito puedes cambiar las entradas y ver cómo se propaga el valor: verde es 1 y gris es 0.',
          'La simplificación se obtiene agrupando minterms equivalentes; conserva la misma tabla de verdad.',
        ]}
      />
    </div>
  )
}
