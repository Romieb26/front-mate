import { useEffect, useState } from 'react'
import LabHeader from '../components/LabHeader'
import { parseList } from '../shared/parsing'
import { startValue } from '../shared/startValue'

export default function FunctionsLab({ onBack, session }) {
  const [domainText, setDomainText] = useState(startValue(session, '1, 2, 3')),
    [codomainText, setCodomainText] = useState(startValue(session, '1, 2, 3, 4')),
    [mapText, setMapText] = useState(startValue(session, '1:1, 2:2, 3:3')),
    [secondText, setSecondText] = useState(startValue(session, '1:2, 2:3, 3:4')),
    [tab, setTab] = useState('analysis')
  useEffect(() => {
    session?.onState({ domain: domainText, codomain: codomainText, map: mapText })
  }, [domainText, codomainText, mapText])
  const A = parseList(domainText),
    B = parseList(codomainText)
  const parseMap = (t) =>
    t
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean)
      .map((x) => {
        const a = x.split(':')
        if (a.length !== 2 || !a[0].trim() || !a[1].trim())
          throw Error('Usa el formato elemento:imagen, por ejemplo 1:2.')
        return [a[0].trim(), a[1].trim()]
      })
  let pairs = [],
    error = ''
  try {
    if (!A.length || !B.length) throw Error('El dominio y el codominio deben contener al menos un elemento.')
    pairs = parseMap(mapText)
    if (pairs.length !== A.length || A.some((a) => pairs.filter((p) => p[0] === a).length !== 1))
      throw Error('Cada elemento del dominio debe tener exactamente una imagen.')
    if (pairs.some(([a, b]) => !A.includes(a) || !B.includes(b)))
      throw Error('Todas las entradas deben pertenecer al dominio y todas las imágenes al codominio.')
    if (new Set(pairs.map((p) => p[0])).size !== pairs.length) throw Error('No repitas elementos del dominio.')
  } catch (e) {
    error = e.message
  }
  const images = [...new Set(pairs.map((p) => p[1]))]
  const injective = !error && images.length === A.length
  const surjective = !error && B.every((b) => images.includes(b))
  const bijective = injective && surjective
  const preimages = B.map((b) => ({ value: b, from: pairs.filter((p) => p[1] === b).map((p) => p[0]) }))
  let composition = [],
    compositionError = ''
  try {
    const g = parseMap(secondText)
    if (new Set(g.map((p) => p[0])).size !== g.length)
      throw Error('La función g no puede repetir elementos de entrada.')
    if (g.some(([x, y]) => !B.includes(x))) throw Error('Las entradas de g deben pertenecer al codominio de f.')
    if (images.some((value) => g.filter((p) => p[0] === value).length !== 1))
      throw Error(
        'g debe definir exactamente una imagen para cada elemento de la imagen de f: ' +
          images.filter((value) => g.filter((p) => p[0] === value).length !== 1).join(', ') +
          '.',
      )
    composition = pairs.map(([x, y]) => [x, y, g.find((p) => p[0] === y)[1]])
  } catch (e) {
    compositionError = e.message
  }
  return (
    <div className="logic-lab">
      <LabHeader
        onBack={onBack}
        kicker="LABORATORIO 04 · FUNCIONES"
        title="Explorador de funciones"
        description="Define una función entre conjuntos, analiza sus propiedades y calcula su composición."
      />
      <div className="logic-workspace set-workspace">
        <section className="panel logic-editor">
          <div className="panel-head">
            <div>
              <h3>1. Define la función f: A → B</h3>
              <p>Separa los elementos con comas y escribe cada correspondencia como origen:imagen.</p>
            </div>
            <span className="logic-step">ENTRADAS</span>
          </div>
          <label className="logic-label">Dominio A</label>
          <input
            className="logic-expression-input"
            value={domainText}
            onChange={(e) => setDomainText(e.target.value)}
          />
          <label className="logic-label">Codominio B</label>
          <input
            className="logic-expression-input"
            value={codomainText}
            onChange={(e) => setCodomainText(e.target.value)}
          />
          <label className="logic-label">Correspondencias de f</label>
          <textarea
            className="logic-expression-input relation-textarea"
            rows={3}
            value={mapText}
            onChange={(e) => setMapText(e.target.value)}
          />
          <div className="logic-examples">
            <span>Ejemplos:</span>
            <button
              onClick={() => {
                setDomainText('1, 2, 3')
                setCodomainText('a, b, c, d')
                setMapText('1:a, 2:b, 3:c')
                session?.onEvent('operacion', { op: 'cargar_ejemplo', ejemplo: 'inyectiva' })
              }}
            >
              Inyectiva
            </button>
            <button
              onClick={() => {
                setDomainText('1, 2, 3, 4')
                setCodomainText('a, b')
                setMapText('1:a, 2:a, 3:b, 4:b')
                session?.onEvent('operacion', { op: 'cargar_ejemplo', ejemplo: 'sobreyectiva' })
              }}
            >
              Sobreyectiva
            </button>
            <button
              onClick={() => {
                setDomainText('1, 2, 3')
                setCodomainText('a, b, c')
                setMapText('1:a, 2:b, 3:c')
                session?.onEvent('operacion', { op: 'cargar_ejemplo', ejemplo: 'biyectiva' })
              }}
            >
              Biyectiva
            </button>
          </div>
          {error && <div className="logic-message error-message">{error}</div>}
          <div className="logic-preview relation-preview">
            <b>Imagen y preimágenes</b>
            {!error && (
              <>
                <span>
                  Imagen de f = {'{'}
                  {images.join(', ')}
                  {'}'}
                </span>
                {preimages.map((item) => (
                  <small key={item.value}>
                    {item.value} ← {'{'}
                    {item.from.join(', ') || 'sin preimagen'}
                    {'}'}
                  </small>
                ))}
              </>
            )}
          </div>
        </section>
        <section className="panel logic-result">
          <div className="panel-head">
            <div>
              <h3>2. Análisis de la función</h3>
              <p>Las propiedades se determinan con base en las correspondencias ingresadas.</p>
            </div>
            <span className="logic-step">RESULTADOS</span>
          </div>
          {error ? (
            <div className="logic-message error-message">Corrige los datos para analizar la función.</div>
          ) : (
            <>
              <div className="relation-property-list">
                {[
                  {
                    label: 'Inyectiva',
                    ok: injective,
                    detail: injective
                      ? 'Elementos distintos del dominio tienen imágenes distintas.'
                      : 'Al menos dos elementos del dominio comparten imagen.',
                  },
                  {
                    label: 'Sobreyectiva',
                    ok: surjective,
                    detail: surjective
                      ? 'Todos los elementos del codominio tienen preimagen.'
                      : 'Sin preimagen: ' + B.filter((b) => !images.includes(b)).join(', '),
                  },
                  {
                    label: 'Biyectiva',
                    ok: bijective,
                    detail: bijective
                      ? 'Es inyectiva y sobreyectiva al mismo tiempo.'
                      : 'Debe cumplir simultáneamente inyectividad y sobreyectividad.',
                  },
                ].map((x) => (
                  <div className="relation-property" key={x.label}>
                    <span className={x.ok ? 'property-ok' : 'property-no'}>{x.ok ? '✓' : '×'}</span>
                    <div>
                      <b>{x.label}</b>
                      <small>{x.detail}</small>
                    </div>
                    <strong className={x.ok ? 'property-ok-text' : 'property-no-text'}>{x.ok ? 'Sí' : 'No'}</strong>
                  </div>
                ))}
              </div>
              <div className="set-result-card">
                <small>Diagrama de correspondencia</small>
                <div className="function-mapping-diagram">
                  <div>
                    <b>Dominio A</b>
                    {A.map((a) => (
                      <span key={a}>{a}</span>
                    ))}
                  </div>
                  <div className="mapping-arrows">
                    <b>f</b>
                    {pairs.map(([a, b]) => (
                      <span key={a}>→</span>
                    ))}
                  </div>
                  <div>
                    <b>Codominio B</b>
                    {B.map((b) => (
                      <span key={b} className={images.includes(b) ? '' : 'mapping-unreached'}>
                        {b}
                      </span>
                    ))}
                  </div>
                </div>
                <span>Los elementos atenuados del codominio no pertenecen a la imagen.</span>
              </div>
            </>
          )}
        </section>
      </div>
      <section className="panel logic-table-panel">
        <div className="logic-tabs">
          <button
            className={tab === 'analysis' ? 'selected' : ''}
            onClick={() => {
              setTab('analysis')
              session?.onEvent('operacion', { op: 'ver_analisis' })
            }}
          >
            Tabla de correspondencias
          </button>
          <button
            className={tab === 'composition' ? 'selected' : ''}
            onClick={() => {
              setTab('composition')
              session?.onEvent('ejecucion', { op: 'composicion' })
            }}
          >
            Composición g ∘ f
          </button>
        </div>
        {tab === 'analysis' ? (
          <>
            <div className="panel-head">
              <div>
                <h3>Pares ordenados</h3>
                <p>Representación tabular de la función f.</p>
              </div>
            </div>
            {!error ? (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Elemento x</th>
                      <th>f(x)</th>
                      <th>Par ordenado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pairs.map(([a, b]) => (
                      <tr key={a}>
                        <td>{a}</td>
                        <td>{b}</td>
                        <td>
                          ({a}, {b})
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="empty">La tabla aparecerá cuando los datos sean válidos.</p>
            )}
          </>
        ) : (
          <>
            <div className="panel-head">
              <div>
                <h3>Composición de funciones</h3>
                <p>Define g y calcula g(f(x)). El dominio de g debe incluir la imagen de f.</p>
              </div>
            </div>
            <label className="logic-label">Correspondencias de g (entrada:salida)</label>
            <textarea
              className="logic-expression-input relation-textarea"
              rows={2}
              value={secondText}
              onChange={(e) => setSecondText(e.target.value)}
            />
            {compositionError ? (
              <div className="logic-message error-message">{compositionError}</div>
            ) : !error ? (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>x</th>
                      <th>f(x)</th>
                      <th>g(f(x))</th>
                    </tr>
                  </thead>
                  <tbody>
                    {composition.map(([a, b, c]) => (
                      <tr key={a}>
                        <td>{a}</td>
                        <td>{b}</td>
                        <td>{c}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="empty">Primero define correctamente f.</p>
            )}
          </>
        )}
      </section>
    </div>
  )
}
