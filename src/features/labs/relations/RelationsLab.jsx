import { useEffect, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import LabHeader from '../components/LabHeader'
import LabHelp from '../components/LabHelp'
import { parseList } from '../shared/parsing'
import { parseRelationPairs } from './parseRelationPairs'
import { startValue } from '../shared/startValue'

export default function RelationsLab({ onBack, session }) {
  const [elements, setElements] = useState(startValue(session, '1, 2, 3'))
  const [pairsText, setPairsText] = useState(startValue(session, '(1,1), (2,2), (3,3), (1,2), (2,1)'))
  useEffect(() => {
    session?.onState({ elements, pairs: pairsText })
  }, [elements, pairsText])
  const [tab, setTab] = useState('properties')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const A = parseList(elements)
  let pairs = [],
    parseError = ''
  try {
    pairs = [...new Map(parseRelationPairs(pairsText).map((pair) => [JSON.stringify(pair), pair])).values()]
  } catch (e) {
    parseError = e.message
  }
  const outside = pairs.filter(([a, b]) => !A.includes(a) || !A.includes(b))
  const has = (a, b) => pairs.some(([x, y]) => x === a && y === b)
  const valid = !parseError && !outside.length && A.length > 0
  const checks = valid
    ? [
        {
          key: 'reflexive',
          label: 'Reflexiva',
          ok: A.every((a) => has(a, a)),
          detail: 'Cada elemento se relaciona consigo mismo: (a,a).',
          missing: A.filter((a) => !has(a, a)).map((a) => `(${a}, ${a})`),
        },
        {
          key: 'symmetric',
          label: 'Simétrica',
          ok: pairs.every(([a, b]) => has(b, a)),
          detail: 'Si (a,b) pertenece a R, también debe pertenecer (b,a).',
          missing: pairs.filter(([a, b]) => !has(b, a)).map(([a, b]) => `(${b}, ${a})`),
        },
        {
          key: 'antisymmetric',
          label: 'Antisimétrica',
          ok: !pairs.some(([a, b]) => a !== b && has(b, a)),
          detail: 'Si (a,b) y (b,a) están en R, entonces a debe ser igual a b.',
          missing: pairs.filter(([a, b]) => a !== b && has(b, a)).map(([a, b]) => `(${a}, ${b}) y (${b}, ${a})`),
        },
        {
          key: 'transitive',
          label: 'Transitiva',
          ok: A.every((a) => A.every((b) => A.every((c) => !has(a, b) || !has(b, c) || has(a, c)))),
          detail: 'Si (a,b) y (b,c) pertenecen a R, también debe estar (a,c).',
          missing: A.flatMap((a) =>
            A.flatMap((b) =>
              A.flatMap((c) =>
                has(a, b) && has(b, c) && !has(a, c) ? [`(${a}, ${b}) y (${b}, ${c}) requieren (${a}, ${c})`] : [],
              ),
            ),
          ),
        },
      ]
    : []
  const equivalence =
    valid &&
    checks.find((x) => x.key === 'reflexive').ok &&
    checks.find((x) => x.key === 'symmetric').ok &&
    checks.find((x) => x.key === 'transitive').ok
  const partialOrder =
    valid &&
    checks.find((x) => x.key === 'reflexive').ok &&
    checks.find((x) => x.key === 'antisymmetric').ok &&
    checks.find((x) => x.key === 'transitive').ok
  const classes = equivalence
    ? A.map((a) => A.filter((b) => has(a, b))).filter(
        (group, i, all) => all.findIndex((g) => g.length === group.length && g.every((x) => group.includes(x))) === i,
      )
    : []
  const loadExample = (kind) => {
    if (kind === 'equivalence') {
      setElements('1, 2, 3, 4')
      setPairsText('(1,1), (2,2), (3,3), (4,4), (1,2), (2,1), (3,4), (4,3)')
    } else if (kind === 'order') {
      setElements('1, 2, 3')
      setPairsText('(1,1), (2,2), (3,3), (1,2), (1,3), (2,3)')
    } else {
      setElements('1, 2, 3')
      setPairsText('(1,1), (2,2), (3,3), (1,2), (2,1)')
    }
    setError('')
    setNotice('Ejemplo cargado. Revisa las propiedades calculadas.')
    session?.onEvent('operacion', { op: 'cargar_ejemplo', ejemplo: kind })
  }
  const reject = (message) => {
    setError(message)
    session?.onEvent('error', { op: 'validar', message })
  }
  const validate = () => {
    if (!A.length) {
      reject('Escribe al menos un elemento en el conjunto A.')
      setNotice('')
      return
    }
    if (parseError) {
      reject(parseError)
      setNotice('')
      return
    }
    if (outside.length) {
      reject(`Los pares contienen elementos que no están en A: ${outside.map(([a, b]) => `(${a}, ${b})`).join(', ')}`)
      setNotice('')
      return
    }
    setError('')
    setNotice(`Relación válida: ${pairs.length} pares ordenados distintos sobre un conjunto de ${A.length} elementos.`)
    session?.onEvent('ejecucion', { op: 'validar', pares: pairs.length, elementos: A.length })
  }
  return (
    <div className="logic-lab relations-lab">
      <LabHeader
        onBack={onBack}
        kicker="LABORATORIO 03 · RELACIONES"
        title="Constructor y analizador de relaciones"
        description="Define un conjunto y una relación para comprobar sus propiedades con resultados verificables."
      />
      <div className="logic-workspace set-workspace">
        <section className="panel logic-editor">
          <div className="panel-head">
            <div>
              <h3>1. Construye la relación</h3>
              <p>La relación se define de A en A mediante pares ordenados.</p>
            </div>
            <span className="logic-step">ENTRADAS</span>
          </div>
          <label className="logic-label">Conjunto A</label>
          <input
            className="logic-expression-input"
            value={elements}
            onChange={(e) => {
              setElements(e.target.value)
              setError('')
              setNotice('')
            }}
            placeholder="Ej. 1, 2, 3"
          />
          <label className="logic-label">Pares ordenados de R</label>
          <textarea
            className="logic-expression-input relation-textarea"
            value={pairsText}
            onChange={(e) => {
              setPairsText(e.target.value)
              setError('')
              setNotice('')
            }}
            placeholder="Ej. (1,1), (1,2), (2,2)"
            rows={4}
          />
          <div className="logic-examples relation-examples">
            <span>Ejemplos:</span>
            <button onClick={() => loadExample('equivalence')}>Equivalencia</button>
            <button onClick={() => loadExample('order')}>Orden</button>
            <button onClick={() => loadExample('custom')}>Simétrica</button>
          </div>
          <div className="logic-actions">
            <button className="primary-btn" onClick={validate}>
              Validar relación <CheckCircle2 size={15} />
            </button>
            <button
              className="outline-btn"
              onClick={() => {
                setElements('')
                setPairsText('')
                setError('')
                setNotice('')
                session?.onEvent('operacion', { op: 'limpiar' })
              }}
            >
              Limpiar
            </button>
          </div>
          {error && <div className="logic-message error-message">{error}</div>}
          {notice && <div className="logic-message success-message">{notice}</div>}
          {parseError && !error && <div className="logic-message error-message">{parseError}</div>}
          {outside.length > 0 && !error && (
            <div className="logic-message error-message">Hay pares con elementos fuera del conjunto A.</div>
          )}
          <div className="relation-preview">
            <b>Vista de la relación</b>
            <span>
              A = {'{'} {A.join(', ')} {'}'}
            </span>
            <span>
              R = {'{'} {pairs.map(([a, b]) => `(${a}, ${b})`).join(', ') || '∅'} {'}'}
            </span>
            <small>
              {pairs.length} par(es) · {new Set(pairs.map((p) => p.join('|'))).size} par(es) distintos
            </small>
          </div>
        </section>
        <section className="panel logic-result">
          <div className="panel-head">
            <div>
              <h3>2. Análisis de propiedades</h3>
              <p>El sistema verifica cada condición de la relación.</p>
            </div>
            <span className="logic-step">ANÁLISIS</span>
          </div>
          {!valid ? (
            <div className="logic-message error-message">
              Completa un conjunto y corrige los pares para obtener el análisis.
            </div>
          ) : (
            <>
              <div className="relation-property-list">
                {checks.map((c) => (
                  <div className="relation-property" key={c.key}>
                    <span className={c.ok ? 'property-ok' : 'property-no'}>{c.ok ? '✓' : '×'}</span>
                    <div>
                      <b>{c.label}</b>
                      <small>{c.detail}</small>
                      {!c.ok && c.missing.length > 0 && (
                        <em>
                          Contraejemplo: {c.missing.slice(0, 3).join('; ')}
                          {c.missing.length > 3 ? '…' : ''}
                        </em>
                      )}
                    </div>
                    <strong className={c.ok ? 'property-ok-text' : 'property-no-text'}>{c.ok ? 'Sí' : 'No'}</strong>
                  </div>
                ))}
              </div>
              <div className="relation-classification">
                <div>
                  <small>Relación de equivalencia</small>
                  <b className={equivalence ? 'property-ok-text' : 'property-no-text'}>
                    {equivalence ? 'Sí cumple' : 'No cumple'}
                  </b>
                </div>
                <div>
                  <small>Relación de orden parcial</small>
                  <b className={partialOrder ? 'property-ok-text' : 'property-no-text'}>
                    {partialOrder ? 'Sí cumple' : 'No cumple'}
                  </b>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
      <section className="panel logic-table-panel">
        <div className="logic-tabs">
          <button
            className={tab === 'properties' ? 'selected' : ''}
            onClick={() => {
              setTab('properties')
              session?.onEvent('operacion', { op: 'ver_propiedades' })
            }}
          >
            Matriz de relación
          </button>
          <button
            className={tab === 'classes' ? 'selected' : ''}
            onClick={() => {
              setTab('classes')
              session?.onEvent('operacion', { op: 'ver_clases_equivalencia' })
            }}
          >
            Clases de equivalencia
          </button>
          <button
            className={tab === 'diagram' ? 'selected' : ''}
            onClick={() => {
              setTab('diagram')
              session?.onEvent('operacion', { op: 'ver_representacion_dirigida' })
            }}
          >
            Representación dirigida
          </button>
        </div>
        {tab === 'properties' && (
          <>
            <div className="panel-head">
              <div>
                <h3>Matriz de la relación</h3>
                <p>La celda contiene 1 si el par (fila, columna) pertenece a R; de lo contrario, contiene 0.</p>
              </div>
            </div>
            {valid ? (
              <div className="table-wrap">
                <table className="relation-matrix">
                  <thead>
                    <tr>
                      <th>R</th>
                      {A.map((a) => (
                        <th key={a}>{a}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {A.map((a) => (
                      <tr key={a}>
                        <th>{a}</th>
                        {A.map((b) => (
                          <td key={b} className={has(a, b) ? 'matrix-one' : 'matrix-zero'}>
                            {has(a, b) ? '1' : '0'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="empty">La matriz aparecerá cuando la relación sea válida.</p>
            )}
          </>
        )}
        {tab === 'classes' && (
          <>
            <div className="panel-head">
              <div>
                <h3>Clases de equivalencia</h3>
                <p>Se muestran únicamente cuando R cumple reflexividad, simetría y transitividad.</p>
              </div>
            </div>
            {equivalence ? (
              <div className="equivalence-classes">
                {classes.map((g, i) => (
                  <div key={i}>
                    <small>Clase de {g[0]}</small>
                    <b>
                      {'{'} {g.join(', ')} {'}'}
                    </b>
                  </div>
                ))}
              </div>
            ) : (
              <div className="logic-message error-message">
                La relación actual no es de equivalencia, por lo que no se pueden presentar clases de equivalencia.
              </div>
            )}
          </>
        )}
        {tab === 'diagram' && (
          <>
            <div className="panel-head">
              <div>
                <h3>Representación dirigida</h3>
                <p>Lista de flechas de la relación. Los pares (a,a) representan lazos.</p>
              </div>
            </div>
            {valid ? (
              <div className="relation-arrows">
                {A.map((a) => (
                  <div key={a} className="relation-arrow-row">
                    <b>{a}</b>
                    <span>→</span>
                    <div>
                      {pairs
                        .filter(([x]) => x === a)
                        .map(([x, y], i) => (
                          <span className="relation-arrow-chip" key={`${x}-${y}-${i}`}>
                            {y}
                            {x === y ? ' · lazo' : ''}
                          </span>
                        ))}
                      {!pairs.some(([x]) => x === a) && <small>Sin flechas de salida</small>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="empty">La representación aparecerá cuando la relación sea válida.</p>
            )}
          </>
        )}
      </section>
      <LabHelp
        title="Conceptos clave"
        items={[
          'Reflexiva: contiene todos los pares (a,a).',
          'Simétrica: cada (a,b) tiene su inverso (b,a).',
          'Antisimétrica: no hay pares inversos entre elementos distintos.',
          'Transitiva: de (a,b) y (b,c) se deduce (a,c).',
        ]}
      />
    </div>
  )
}
