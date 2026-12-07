import { useEffect, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import LabHeader from '../components/LabHeader'
import LabHelp from '../components/LabHelp'
import { parseLogic, logicVariables, evaluateLogic } from '../shared/logicEngine'
import LogicTree from '../shared/LogicTree'
import { LOGIC_OPERATORS } from './logicOperators'
import { startValue } from '../shared/startValue'

export default function LogicLab({ onBack, session }) {
  const [expression, setExpression] = useState(startValue(session, '(P ∧ Q) → ¬R'))
  const [compare, setCompare] = useState(startValue(session, '¬P ∨ ¬Q ∨ ¬R'))
  const [showCompare, setShowCompare] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [activeTab, setActiveTab] = useState('tabla')
  const parsed = (() => {
    try {
      return { ast: parseLogic(expression), error: '' }
    } catch (e) {
      return { ast: null, error: e.message }
    }
  })()
  const variables = parsed.ast ? logicVariables(parsed.ast) : []
  const rows =
    parsed.ast && variables.length <= 8
      ? Array.from({ length: 2 ** variables.length }, (_, i) => {
          const values = {}
          variables.forEach((v, j) => (values[v] = !!(i & (1 << (variables.length - j - 1)))))
          return { values, result: evaluateLogic(parsed.ast, values) }
        })
      : []
  let second = null,
    equivalent = null,
    secondError = ''
  if (showCompare && parsed.ast) {
    try {
      second = parseLogic(compare)
      const all = [...new Set([...variables, ...logicVariables(second)])].sort()
      if (all.length <= 8) {
        equivalent = Array.from({ length: 2 ** all.length }, (_, i) => {
          const vals = {}
          all.forEach((v, j) => (vals[v] = !!(i & (1 << (all.length - j - 1)))))
          return evaluateLogic(parsed.ast, vals) === evaluateLogic(second, vals)
        }).every(Boolean)
      }
    } catch (e) {
      secondError = e.message
    }
  }
  useEffect(() => {
    session?.onState({ expression })
  }, [expression])
  const insert = (value) => {
    setExpression((old) => old + value)
    setError('')
    setNotice('')
  }
  const evaluateNow = () => {
    session?.onEvent('ejecucion', { op: 'evaluar', expression })
    if (parsed.error) {
      session?.onEvent('error', { op: 'evaluar', message: parsed.error })
      setError(parsed.error)
      setNotice('')
      return
    }
    if (variables.length > 8) {
      setError('Para mostrar la tabla utiliza como máximo 8 variables.')
      return
    }
    setError('')
    setNotice(
      `Expresión válida: ${rows.filter((r) => r.result).length} de ${rows.length} combinaciones producen verdadero.`,
    )
    setActiveTab('tabla')
  }
  return (
    <div className="logic-lab">
      <LabHeader
        onBack={onBack}
        kicker="LABORATORIO 01 · LÓGICA PROPOSICIONAL"
        title="Constructor de expresiones lógicas"
        description="Escribe una proposición, evalúala y comprueba sus resultados mediante una tabla de verdad."
      />
      <div className="logic-workspace">
        <section className="panel logic-editor">
          <div className="panel-head">
            <div>
              <h3>1. Construye tu expresión</h3>
              <p>Usa variables como P, Q y R, junto con los operadores lógicos.</p>
            </div>
            <span className="logic-step">EDITOR</span>
          </div>
          <label className="logic-label">Expresión proposicional</label>
          <input
            className="logic-expression-input"
            value={expression}
            onChange={(e) => {
              setExpression(e.target.value)
              setError('')
              setNotice('')
            }}
            placeholder="Ej. (P ∧ Q) → ¬R"
          />
          <div className="logic-keyboard">
            {['P', 'Q', 'R', 'S'].map((v) => (
              <button key={v} onClick={() => insert(v)}>
                {v}
              </button>
            ))}
            {LOGIC_OPERATORS.map((op) => (
              <button key={op.label} onClick={() => insert(op.value)}>
                {op.label}
              </button>
            ))}
          </div>
          <div className="logic-examples">
            <span>Ejemplos:</span>
            <button onClick={() => setExpression('P ∧ Q')}>P ∧ Q</button>
            <button onClick={() => setExpression('P → Q')}>P → Q</button>
            <button onClick={() => setExpression('(P ∨ Q) ↔ ¬R')}>(P ∨ Q) ↔ ¬R</button>
          </div>
          <div className="logic-actions">
            <button className="primary-btn" onClick={evaluateNow}>
              Evaluar expresión <CheckCircle2 size={15} />
            </button>
            <button
              className="outline-btn"
              onClick={() => {
                setExpression('')
                setError('')
                setNotice('')
              }}
            >
              Limpiar
            </button>
          </div>
          {error && <div className="logic-message error-message">{error}</div>}
          {parsed.error && !error && <div className="logic-message error-message">{parsed.error}</div>}
          {notice && <div className="logic-message success-message">{notice}</div>}
        </section>
        <section className="panel logic-result">
          <div className="panel-head">
            <div>
              <h3>2. Resultado y estructura</h3>
              <p>Vista previa del árbol sintáctico.</p>
            </div>
            <span className="logic-step">ANÁLISIS</span>
          </div>
          {parsed.ast ? (
            <>
              <div className="logic-summary">
                <div>
                  <small>Variables detectadas</small>
                  <b>{variables.join(', ') || 'Ninguna'}</b>
                </div>
                <div>
                  <small>Combinaciones</small>
                  <b>{variables.length <= 8 ? rows.length : 'Más de 256'}</b>
                </div>
              </div>
              <div className="logic-tree-scroll">
                <LogicTree node={parsed.ast} />
              </div>
            </>
          ) : (
            <div className="empty">Corrige la expresión para visualizar su estructura.</div>
          )}
        </section>
      </div>
      <section className="panel logic-table-panel">
        <div className="panel-head">
          <div>
            <h3>3. Análisis lógico</h3>
            <p>Consulta la tabla de verdad o verifica si dos expresiones son equivalentes.</p>
          </div>
        </div>
        <div className="logic-tabs">
          <button className={activeTab === 'tabla' ? 'selected' : ''} onClick={() => setActiveTab('tabla')}>
            Tabla de verdad
          </button>
          <button
            className={activeTab === 'equivalencia' ? 'selected' : ''}
            onClick={() => {
              setActiveTab('equivalencia')
              setShowCompare(true)
            }}
          >
            Equivalencias
          </button>
        </div>
        {activeTab === 'tabla' && (
          <>
            {parsed.ast && variables.length <= 8 ? (
              <div className="table-wrap">
                <table className="logic-truth-table">
                  <thead>
                    <tr>
                      {variables.map((v) => (
                        <th key={v}>{v}</th>
                      ))}
                      <th>Resultado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r, i) => (
                      <tr key={i}>
                        {variables.map((v) => (
                          <td key={v}>{r.values[v] ? 'V' : 'F'}</td>
                        ))}
                        <td>
                          <b className={r.result ? 'truth-true' : 'truth-false'}>{r.result ? 'V' : 'F'}</b>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty">Introduce una expresión válida con máximo 8 variables para generar la tabla.</div>
            )}
          </>
        )}
        {activeTab === 'equivalencia' && (
          <div className="equivalence-box">
            <label className="logic-label">Segunda expresión para comparar</label>
            <input
              className="logic-expression-input"
              value={compare}
              onChange={(e) => setCompare(e.target.value)}
              placeholder="Escribe otra expresión"
            />
            <button
              className="primary-btn"
              onClick={() => {
                session?.onEvent('operacion', { op: 'equivalencia', a: expression, b: compare })
                setShowCompare(true)
                if (!parsed.ast) {
                  setError(parsed.error)
                  return
                }
                try {
                  const b = parseLogic(compare)
                  const all = [...new Set([...variables, ...logicVariables(b)])].sort()
                  if (all.length > 8) throw new Error('La comparación admite hasta 8 variables.')
                  setError('')
                  setNotice('')
                  setCompare(compare)
                  setActiveTab('equivalencia')
                } catch (e) {
                  setError(e.message)
                }
              }}
            >
              Comprobar equivalencia
            </button>
            {showCompare && parsed.ast && secondError && (
              <div className="logic-message error-message">{secondError}</div>
            )}
            {showCompare && parsed.ast && second && !secondError && (
              <div className={'logic-message ' + (equivalent ? 'success-message' : 'error-message')}>
                {equivalent
                  ? 'Las expresiones son lógicamente equivalentes.'
                  : 'Las expresiones NO son lógicamente equivalentes.'}
              </div>
            )}
          </div>
        )}
      </section>
      <LabHelp
        title="Guía rápida de operadores"
        items={[
          '¬ Negación: invierte el valor',
          '∧ Conjunción: ambas verdaderas',
          '∨ Disyunción: al menos una verdadera',
          '→ Implicación: solo es falsa cuando V → F',
          '↔ Bicondicional: ambas tienen el mismo valor',
        ]}
      />
    </div>
  )
}
