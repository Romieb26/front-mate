import { useEffect, useState } from 'react'
import LabHeader from '../components/LabHeader'
import LabHelp from '../components/LabHelp'
import { parseList } from '../shared/parsing'
import { startValue } from '../shared/startValue'

export default function SetLab({ onBack, session }) {
  const [setA, setSetA] = useState(startValue(session, '1, 2, 3, 4'))
  const [setB, setSetB] = useState(startValue(session, '3, 4, 5, 6'))
  const [universe, setUniverse] = useState(startValue(session, '1, 2, 3, 4, 5, 6, 7, 8'))
  const [operation, setOperation] = useState('union')
  const [view, setView] = useState('operations')
  useEffect(() => {
    session?.onState({ A: setA, B: setB })
  }, [setA, setB])
  const A = parseList(setA),
    B = parseList(setB),
    U = parseList(universe)
  const intersection = A.filter((x) => B.includes(x))
  const union = [...new Set([...A, ...B])]
  const differenceAB = A.filter((x) => !B.includes(x))
  const differenceBA = B.filter((x) => !A.includes(x))
  const complementA = U.filter((x) => !A.includes(x))
  const complementB = U.filter((x) => !B.includes(x))
  const cartesian = A.flatMap((a) => B.map((b) => `(${a}, ${b})`))
  const operations = {
    union: { label: 'Unión A ∪ B', items: union, explain: 'Elementos que pertenecen a A, a B o a ambos conjuntos.' },
    intersection: {
      label: 'Intersección A ∩ B',
      items: intersection,
      explain: 'Elementos que pertenecen simultáneamente a A y a B.',
    },
    ab: {
      label: 'Diferencia A − B',
      items: differenceAB,
      explain: 'Elementos que están en A, pero no pertenecen a B.',
    },
    ba: {
      label: 'Diferencia B − A',
      items: differenceBA,
      explain: 'Elementos que están en B, pero no pertenecen a A.',
    },
    ca: {
      label: 'Complemento de A (Aᶜ)',
      items: complementA,
      explain: 'Elementos del universo U que no pertenecen a A.',
    },
    cb: {
      label: 'Complemento de B (Bᶜ)',
      items: complementB,
      explain: 'Elementos del universo U que no pertenecen a B.',
    },
  }
  const selected = operations[operation]
  const validUniverse = [...new Set([...A, ...B])].every((x) => U.includes(x))
  return (
    <div className="logic-lab set-lab">
      <LabHeader
        onBack={onBack}
        kicker="LABORATORIO 02 · CONJUNTOS"
        title="Explorador de operaciones entre conjuntos"
        description="Define tus conjuntos, ejecuta operaciones y verifica los elementos obtenidos."
      />
      <div className="logic-workspace set-workspace">
        <section className="panel logic-editor">
          <div className="panel-head">
            <div>
              <h3>1. Define los conjuntos</h3>
              <p>Escribe los elementos separados por comas. Se eliminan los repetidos.</p>
            </div>
            <span className="logic-step">ENTRADAS</span>
          </div>
          <label className="logic-label">Conjunto A</label>
          <input
            className="logic-expression-input"
            value={setA}
            onChange={(e) => setSetA(e.target.value)}
            placeholder="Ej. 1, 2, 3, 4"
          />
          <label className="logic-label">Conjunto B</label>
          <input
            className="logic-expression-input"
            value={setB}
            onChange={(e) => setSetB(e.target.value)}
            placeholder="Ej. 3, 4, 5, 6"
          />
          <label className="logic-label">Universo U (para complementos)</label>
          <input
            className="logic-expression-input"
            value={universe}
            onChange={(e) => setUniverse(e.target.value)}
            placeholder="Ej. 1, 2, 3, 4, 5, 6, 7, 8"
          />
          <div className="set-preview">
            <div>
              <b>A</b>
              <span>{A.length ? `{ ${A.join(', ')} }` : '∅'}</span>
            </div>
            <div>
              <b>B</b>
              <span>{B.length ? `{ ${B.join(', ')} }` : '∅'}</span>
            </div>
            <div>
              <b>U</b>
              <span>{U.length ? `{ ${U.join(', ')} }` : '∅'}</span>
            </div>
          </div>
          {!validUniverse && (
            <div className="logic-message error-message">
              El universo U debe contener todos los elementos de A y B para representar correctamente los complementos.
            </div>
          )}
          <div className="logic-examples">
            <span>Ejemplos rápidos:</span>
            <button
              onClick={() => {
                setSetA('a, b, c')
                setSetB('b, c, d')
                setUniverse('a, b, c, d, e')
                session?.onEvent('operacion', { op: 'cargar_ejemplo', ejemplo: 'letras' })
              }}
            >
              Letras
            </button>
            <button
              onClick={() => {
                setSetA('1, 2, 3, 4')
                setSetB('3, 4, 5, 6')
                setUniverse('1, 2, 3, 4, 5, 6, 7, 8')
                session?.onEvent('operacion', { op: 'cargar_ejemplo', ejemplo: 'numeros' })
              }}
            >
              Números
            </button>
          </div>
        </section>
        <section className="panel logic-result">
          <div className="panel-head">
            <div>
              <h3>2. Resultado de la operación</h3>
              <p>Selecciona la operación que deseas comprobar.</p>
            </div>
            <span className="logic-step">CÁLCULO</span>
          </div>
          <div className="set-operation-grid">
            {Object.entries(operations).map(([key, item]) => (
              <button
                key={key}
                className={operation === key ? 'selected' : ''}
                onClick={() => {
                  setOperation(key)
                  session?.onEvent('operacion', { op: key })
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="set-result-card">
            <small>{selected.label}</small>
            <strong>{selected.items.length ? `{ ${selected.items.join(', ')} }` : '∅'}</strong>
            <span>{selected.items.length} elemento(s)</span>
          </div>
          <p className="set-explanation">{selected.explain}</p>
          <div className="set-membership">
            <b>Comprobación de pertenencia</b>
            {[...new Set([...A, ...B, ...U])].slice(0, 12).map((item) => (
              <div key={item}>
                <span>{item}</span>
                <small>
                  A: {A.includes(item) ? 'Sí' : 'No'} · B: {B.includes(item) ? 'Sí' : 'No'} · Resultado:{' '}
                  {selected.items.includes(item) ? 'Sí' : 'No'}
                </small>
              </div>
            ))}
          </div>
        </section>
      </div>
      <section className="panel logic-table-panel">
        <div className="logic-tabs">
          <button
            className={view === 'operations' ? 'selected' : ''}
            onClick={() => {
              setView('operations')
              session?.onEvent('operacion', { op: 'ver_operaciones' })
            }}
          >
            Representación visual
          </button>
          <button
            className={view === 'cartesian' ? 'selected' : ''}
            onClick={() => {
              setView('cartesian')
              session?.onEvent('operacion', { op: 'producto_cartesiano' })
            }}
          >
            Producto cartesiano
          </button>
        </div>
        {view === 'operations' ? (
          <>
            <div className="panel-head">
              <div>
                <h3>Diagrama de conjuntos</h3>
                <p>Vista de los elementos compartidos y exclusivos de cada conjunto.</p>
              </div>
            </div>
            <div className="set-venn">
              <div className="venn-circle venn-a">
                <b>A</b>
                {A.filter((x) => !B.includes(x)).map((x) => (
                  <span key={x}>{x}</span>
                ))}
              </div>
              <div className="venn-circle venn-b">
                <b>B</b>
                {B.filter((x) => !A.includes(x)).map((x) => (
                  <span key={x}>{x}</span>
                ))}
              </div>
              <div className="venn-intersection">
                {intersection.map((x) => (
                  <span key={x}>{x}</span>
                ))}
              </div>
            </div>
            <div className="set-legend">
              <span>
                <i className="legend-a" />
                Solo A
              </span>
              <span>
                <i className="legend-i" />A ∩ B
              </span>
              <span>
                <i className="legend-b" />
                Solo B
              </span>
            </div>
          </>
        ) : (
          <>
            <div className="panel-head">
              <div>
                <h3>Producto cartesiano A × B</h3>
                <p>Pares ordenados donde el primer elemento pertenece a A y el segundo a B.</p>
              </div>
              <span className="logic-step">{cartesian.length} PARES</span>
            </div>
            {cartesian.length > 100 ? (
              <div className="logic-message error-message">
                El producto tiene más de 100 pares. Reduce los elementos para visualizarlo.
              </div>
            ) : (
              <div className="cartesian-grid">
                {cartesian.map((pair, i) => (
                  <span key={i}>{pair}</span>
                ))}
              </div>
            )}
            <p className="set-explanation">
              |A × B| = |A| × |B| = {A.length} × {B.length} = <b>{cartesian.length}</b>
            </p>
          </>
        )}
      </section>
      <LabHelp
        title="Conceptos clave"
        items={[
          '∪ Unión: A o B',
          '∩ Intersección: A y B',
          '− Diferencia: elementos exclusivos',
          'ᶜ Complemento: elementos fuera del conjunto dentro de U',
          '× Producto cartesiano: pares ordenados',
        ]}
      />
    </div>
  )
}
