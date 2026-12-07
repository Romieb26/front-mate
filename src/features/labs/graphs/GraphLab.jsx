import { useEffect, useState } from 'react'
import LabHeader from '../components/LabHeader'
import LabHelp from '../components/LabHelp'
import { parseList } from '../shared/parsing'
import { startValue } from '../shared/startValue'
import GraphCanvas from './GraphCanvas'
import {
  EDGE_RE,
  addEdgeText,
  addVertexText,
  circularLayout,
  edgeKey,
  nextVertexName,
  pathPairs,
  removeEdgeText,
  removeVertexText,
  shortestPaths,
  traverseGraph,
} from './graphModel'

export default function GraphLab({ onBack, session }) {
  const [verticesText, setVerticesText] = useState(startValue(session, 'A, B, C, D'))
  const [edgesText, setEdgesText] = useState(startValue(session, 'A-B:2, A-C:5, B-C:1, B-D:4, C-D:2'))
  const [directed, setDirected] = useState(false)
  const [weighted, setWeighted] = useState(true)
  const [start, setStart] = useState('A')
  const [tab, setTab] = useState('editor')
  const [positions, setPositions] = useState({})
  const [canvasMode, setCanvasMode] = useState('mover')
  const [newWeight, setNewWeight] = useState('1')
  const [travMode, setTravMode] = useState('BFS')
  const [step, setStep] = useState(null)
  const [target, setTarget] = useState(null)
  const [notice, setNotice] = useState('')
  useEffect(() => {
    session?.onState({ vertices: verticesText, edges: edgesText, directed, weighted })
  }, [verticesText, edgesText, directed, weighted])
  const vertices = parseList(verticesText)
  let edges = [],
    error = ''
  try {
    if (!vertices.length) throw Error('Agrega al menos un vértice.')
    const rawEdges = edgesText
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean)
    const seenEdges = new Set()
    edges = rawEdges.map((x) => {
      const m = x.match(EDGE_RE)
      if (!m) throw Error(`Arista no válida: ${x}. Usa A-B o A-B:3.`)
      const a = m[1],
        b = m[2]
      if (!vertices.includes(a) || !vertices.includes(b))
        throw Error(`Todos los extremos de ${x} deben existir en la lista de vértices.`)
      const supplied = m[3] !== undefined
      const weight = weighted ? (supplied ? Number(m[3]) : 1) : 1
      if (weighted && weight < 0) throw Error('Dijkstra requiere pesos no negativos. Corrige ' + x + '.')
      const key = directed ? `${a}->${b}` : [a, b].sort().join('--')
      if (seenEdges.has(key)) throw Error(`La arista ${a}-${b} está repetida.`)
      seenEdges.add(key)
      return { a, b, w: weight }
    })
  } catch (e) {
    error = e.message
  }
  const initial = vertices.includes(start) ? start : vertices[0]
  const adj = Object.fromEntries(vertices.map((v) => [v, []]))
  if (!error)
    edges.forEach((e) => {
      adj[e.a].push({ v: e.b, w: e.w })
      if (!directed && e.a !== e.b) adj[e.b].push({ v: e.a, w: e.w })
    })
  const trav = traverseGraph(adj, initial, travMode)
  const bfsOrder = traverseGraph(adj, initial, 'BFS').order
  const dfsOrder = traverseGraph(adj, initial, 'DFS').order
  const paths = error ? [] : shortestPaths(vertices, adj, initial)
  useEffect(() => setStep(null), [travMode, initial, verticesText, edgesText, directed])

  // Posiciones: las que el usuario movió o colocó; el resto, en círculo.
  const base = circularLayout(vertices)
  const pos = Object.fromEntries(vertices.map((v) => [v, positions[v] ?? base[v]]))

  // Qué resalta el lienzo según la pestaña activa.
  const highlightEdges = new Set()
  const badges = {}
  const nodeStates = {}
  const shown = step === null ? trav.order.length : Math.min(step, trav.order.length)
  if (!error && tab === 'editor') {
    trav.order.slice(0, shown).forEach((v, i) => {
      badges[v] = i + 1
      nodeStates[v] = 'visited'
      if (trav.parent[v] !== undefined) highlightEdges.add(edgeKey(trav.parent[v], v, directed))
    })
  } else if (!error && tab === 'paths') {
    paths.forEach((x) => {
      if (Number.isFinite(x.d)) badges[x.v] = Number(x.d.toFixed(3))
    })
    const selected = target ? paths.find((x) => x.v === target) : null
    if (selected) {
      pathPairs(selected.path).forEach(([p, q]) => highlightEdges.add(edgeKey(p, q, directed)))
      selected.path.forEach((v) => (nodeStates[v] = 'visited'))
    } else {
      paths.forEach((x) => {
        if (x.prev !== undefined) highlightEdges.add(edgeKey(x.prev, x.v, directed))
      })
    }
  }

  // Edición desde el lienzo: siempre pasa por el texto, que es lo que se guarda como respuesta.
  const addVertexAt = (x, y) => {
    const name = nextVertexName(vertices)
    setPositions({ ...pos, [name]: { x, y } })
    setVerticesText(addVertexText(verticesText, name))
    setNotice('')
    session?.onEvent('operacion', { op: 'agregar_vertice', vertice: name })
  }
  const addEdgeBetween = (a, b) => {
    if (error) return setNotice('Corrige las entradas del editor antes de agregar aristas.')
    if (edges.some((e) => edgeKey(e.a, e.b, directed) === edgeKey(a, b, directed)))
      return setNotice(`La arista ${a}-${b} ya existe.`)
    const w = Number(newWeight)
    if (weighted && (newWeight === '' || !Number.isFinite(w) || w < 0))
      return setNotice('El peso de la nueva arista debe ser un número mayor o igual que 0.')
    setEdgesText(addEdgeText(edgesText, a, b, weighted, w))
    setNotice('')
    session?.onEvent('operacion', { op: 'agregar_arista', origen: a, destino: b })
  }
  const removeEdgeAt = (index) => {
    if (error) return setNotice('Corrige las entradas del editor antes de eliminar aristas.')
    const e = edges[index]
    setEdgesText(removeEdgeText(edgesText, index))
    setNotice('')
    if (e) session?.onEvent('operacion', { op: 'eliminar_arista', origen: e.a, destino: e.b })
  }
  const removeVertexNamed = (name) => {
    const next = removeVertexText(verticesText, edgesText, name)
    setVerticesText(next.vertices)
    setEdgesText(next.edges)
    const { [name]: _gone, ...rest } = pos
    setPositions(rest)
    if (target === name) setTarget(null)
    setNotice('')
    session?.onEvent('operacion', { op: 'eliminar_vertice', vertice: name })
  }
  const pickNode = (v) => {
    if (tab === 'paths') {
      setTarget(v)
      session?.onEvent('operacion', { op: 'ver_ruta', destino: v })
    } else {
      setStart(v)
      session?.onEvent('operacion', { op: 'vertice_inicial', vertice: v })
    }
  }
  const changeCanvasMode = (m) => {
    setCanvasMode(m)
    setNotice('')
    session?.onEvent('operacion', { op: 'modo_lienzo', modo: m })
  }

  const matrix = vertices.map((a) => vertices.map((b) => adj[a]?.find((x) => x.v === b)?.w ?? 0))
  return (
    <div className="logic-lab">
      <LabHeader
        onBack={onBack}
        kicker="LABORATORIO 05 · GRAFOS"
        title="Editor y analizador de grafos"
        description="Construye un grafo, consulta sus representaciones, realiza recorridos y calcula rutas mínimas."
      />
      <div className="logic-workspace set-workspace">
        <section className="panel logic-editor">
          <div className="panel-head">
            <div>
              <h3>1. Construye tu grafo</h3>
              <p>Vértices separados por comas. Aristas con formato A-B:2.</p>
            </div>
            <span className="logic-step">EDITOR</span>
          </div>
          <label className="logic-label">Vértices</label>
          <input
            className="logic-expression-input"
            value={verticesText}
            onChange={(e) => setVerticesText(e.target.value)}
            placeholder="A, B, C, D"
          />
          <label className="logic-label">Aristas</label>
          <textarea
            className="logic-expression-input relation-textarea"
            rows={4}
            value={edgesText}
            onChange={(e) => setEdgesText(e.target.value)}
            placeholder="A-B:2, B-C:3"
          />
          <div className="logic-actions">
            <button
              className={'outline-btn ' + (!directed ? 'selected' : '')}
              onClick={() => {
                setDirected(false)
                session?.onEvent('operacion', { op: 'tipo_grafo', dirigido: false })
              }}
            >
              No dirigido
            </button>
            <button
              className={'outline-btn ' + (directed ? 'selected' : '')}
              onClick={() => {
                setDirected(true)
                session?.onEvent('operacion', { op: 'tipo_grafo', dirigido: true })
              }}
            >
              Dirigido
            </button>
            <button
              className={'outline-btn ' + (weighted ? 'selected' : '')}
              onClick={() => {
                setWeighted(!weighted)
                session?.onEvent('operacion', { op: 'ponderado', valor: !weighted })
              }}
            >
              Ponderado: {weighted ? 'Sí' : 'No'}
            </button>
          </div>
          <label className="logic-label">Vértice inicial</label>
          <select
            className="logic-expression-input"
            value={initial || ''}
            onChange={(e) => {
              setStart(e.target.value)
              session?.onEvent('operacion', { op: 'vertice_inicial', vertice: e.target.value })
            }}
          >
            {vertices.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
          {error && <div className="logic-message error-message">{error}</div>}
          <div className="relation-preview">
            <b>Resumen</b>
            <span>|V| = {vertices.length} vértices</span>
            <span>|E| = {edges.length} aristas</span>
            <small>
              {directed ? 'Grafo dirigido' : 'Grafo no dirigido'} · {weighted ? 'Ponderado' : 'No ponderado'}
            </small>
          </div>
        </section>
        <section className="panel logic-result">
          <div className="panel-head">
            <div>
              <h3>2. Representación del grafo</h3>
              <p>Consulta las conexiones de cada vértice.</p>
            </div>
            <span className="logic-step">GRAFO</span>
          </div>
          <div className="graph-toolbar" role="toolbar" aria-label="Herramientas del lienzo">
            {[
              ['mover', 'Mover'],
              ['vertice', 'Agregar vértice'],
              ['arista', 'Agregar arista'],
              ['borrar', 'Eliminar'],
            ].map(([key, label]) => (
              <button
                key={key}
                className={'outline-btn ' + (canvasMode === key ? 'selected' : '')}
                onClick={() => changeCanvasMode(key)}
              >
                {label}
              </button>
            ))}
            {weighted && canvasMode === 'arista' && (
              <label className="graph-weight-field">
                Peso
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={newWeight}
                  onChange={(e) => setNewWeight(e.target.value)}
                />
              </label>
            )}
          </div>
          {error && <div className="logic-message error-message">Corrige las entradas para analizar el grafo.</div>}
          {notice && <div className="logic-message error-message">{notice}</div>}
          <GraphCanvas
            vertices={vertices}
            edges={error ? [] : edges}
            directed={directed}
            weighted={weighted}
            positions={pos}
            mode={canvasMode}
            startVertex={initial}
            highlightEdges={highlightEdges}
            badges={badges}
            nodeStates={nodeStates}
            onMove={(v, x, y) => setPositions((prev) => ({ ...pos, ...prev, [v]: { x, y } }))}
            onPickNode={pickNode}
            onAddVertex={addVertexAt}
            onAddEdge={addEdgeBetween}
            onRemoveEdge={removeEdgeAt}
            onRemoveVertex={removeVertexNamed}
          />
          <div className="logic-tabs">
            <button
              className={tab === 'editor' ? 'selected' : ''}
              onClick={() => {
                setTab('editor')
                session?.onEvent('ejecucion', { op: 'recorridos', origen: initial })
              }}
            >
              Recorridos
            </button>
            <button
              className={tab === 'matrix' ? 'selected' : ''}
              onClick={() => {
                setTab('matrix')
                session?.onEvent('operacion', { op: 'ver_matriz' })
              }}
            >
              Matriz
            </button>
            <button
              className={tab === 'list' ? 'selected' : ''}
              onClick={() => {
                setTab('list')
                session?.onEvent('operacion', { op: 'ver_lista_adyacencia' })
              }}
            >
              Lista de adyacencia
            </button>
            <button
              className={tab === 'paths' ? 'selected' : ''}
              onClick={() => {
                setTab('paths')
                session?.onEvent('ejecucion', { op: 'dijkstra', origen: initial, ponderado: weighted })
              }}
            >
              Rutas mínimas
            </button>
          </div>
          {!error && tab === 'editor' && (
            <div className="relation-classification">
              <div>
                <small>Anchura (BFS)</small>
                <b>{bfsOrder.join(' → ') || '—'}</b>
              </div>
              <div>
                <small>Profundidad (DFS)</small>
                <b>{dfsOrder.join(' → ') || '—'}</b>
              </div>
              <div className="graph-trav-controls">
                <small>Ver en el lienzo</small>
                <div className="graph-trav-modes">
                  {['BFS', 'DFS'].map((m) => (
                    <button
                      key={m}
                      className={'outline-btn ' + (travMode === m ? 'selected' : '')}
                      onClick={() => {
                        setTravMode(m)
                        session?.onEvent('operacion', { op: 'modo_recorrido', modo: m })
                      }}
                    >
                      {m}
                    </button>
                  ))}
                </div>
                <label className="graph-step-field">
                  Paso {shown} de {trav.order.length}
                  <input
                    type="range"
                    className="graph-step"
                    min={0}
                    max={trav.order.length}
                    value={shown}
                    onChange={(e) => setStep(Number(e.target.value))}
                    onPointerUp={() => session?.onEvent('operacion', { op: 'paso_recorrido', modo: travMode, paso: shown })}
                    onKeyUp={() => session?.onEvent('operacion', { op: 'paso_recorrido', modo: travMode, paso: shown })}
                  />
                </label>
              </div>
              <p className="helper-note">
                Los recorridos comienzan en {initial} y visitan los vértices alcanzables desde ese punto. En el lienzo,
                el número de cada vértice es su orden de visita y las aristas resaltadas forman el árbol del recorrido.
              </p>
            </div>
          )}
          {!error && tab === 'matrix' && (
            <div className="table-wrap">
              <table className="relation-matrix">
                <thead>
                  <tr>
                    <th>V</th>
                    {vertices.map((v) => (
                      <th key={v}>{v}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {vertices.map((v, i) => (
                    <tr key={v}>
                      <th>{v}</th>
                      {matrix[i].map((n, j) => (
                        <td key={j}>{n}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="helper-note">
                Cada celda muestra el peso de la arista. Un 0 indica que no existe conexión; en grafos no ponderados, 1
                indica conexión.
              </p>
            </div>
          )}
          {!error && tab === 'list' && (
            <div className="relation-arrows">
              {vertices.map((v) => (
                <div className="relation-arrow-row" key={v}>
                  <b>{v}</b>
                  <span>:</span>
                  <div>
                    {(adj[v] || []).length ? (
                      (adj[v] || []).map((x) => (
                        <span className="relation-arrow-chip" key={`${v}-${x.v}`}>
                          {x.v}
                          {weighted ? ` (${x.w})` : ''}
                        </span>
                      ))
                    ) : (
                      <small>Sin vecinos</small>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
          {!error && tab === 'paths' && (
            <div className="table-wrap">
              <p className="helper-note">
                {weighted
                  ? 'Se utiliza el algoritmo de Dijkstra.'
                  : 'En un grafo no ponderado, cada arista tiene costo 1.'}{' '}
                En el lienzo, cada vértice muestra su costo mínimo. Haz clic en un destino (tabla o lienzo) para resaltar su ruta.
              </p>
              <table>
                <thead>
                  <tr>
                    <th>Destino</th>
                    <th>Costo mínimo</th>
                    <th>Ruta</th>
                  </tr>
                </thead>
                <tbody>
                  {paths.map((x) => (
                    <tr
                      key={x.v}
                      className={'graph-path-row ' + (target === x.v ? 'selected' : '')}
                      onClick={() => {
                        setTarget(x.v)
                        session?.onEvent('operacion', { op: 'ver_ruta', destino: x.v })
                      }}
                    >
                      <td>{x.v}</td>
                      <td>{Number.isFinite(x.d) ? x.d : '∞'}</td>
                      <td>{x.path.join(' → ') || 'Sin ruta'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
      <LabHelp
        title="Conceptos clave"
        items={[
          'Puedes arrastrar los vértices; mover el dibujo no cambia el grafo.',
          'Vértice: cada nodo del grafo.',
          'Arista: conexión entre dos vértices.',
          'BFS: recorre primero los vecinos más cercanos.',
          'DFS: explora una rama antes de retroceder.',
          'Dijkstra: calcula rutas de costo mínimo con pesos no negativos.',
        ]}
      />
    </div>
  )
}
