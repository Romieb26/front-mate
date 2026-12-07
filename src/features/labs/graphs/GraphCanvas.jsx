import { useId, useRef, useState } from 'react'
import { CANVAS_H, CANVAS_W, NODE_R, clampPoint, edgeKey } from './graphModel'

const COLORS = {
  edge: '#94a3b8',
  hot: '#d97706',
  node: '#edf4ff',
  nodeStroke: '#78a5eb',
  nodeText: '#24558f',
  start: '#2563eb',
  visited: '#fde68a',
  pending: '#bbf7d0',
}

const unit = (dx, dy) => {
  const d = Math.hypot(dx, dy) || 1
  return { x: dx / d, y: dy / d }
}

/** Geometría de una arista: trayecto SVG, posición de la etiqueta y si lleva flecha. */
export function edgeGeometry(edge, pos, hasReverse, directed) {
  const p1 = pos[edge.a]
  const p2 = pos[edge.b]
  if (!p1 || !p2) return null
  if (edge.a === edge.b) {
    const { x, y } = p1
    return {
      d: `M ${x - 9} ${y - NODE_R + 3} C ${x - 34} ${y - NODE_R - 42} ${x + 34} ${y - NODE_R - 42} ${x + 9} ${y - NODE_R + 3}`,
      label: { x, y: y - NODE_R - 30 },
    }
  }
  const mid = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 }
  const u = unit(p2.x - p1.x, p2.y - p1.y)
  const normal = { x: -u.y, y: u.x }
  const curved = directed && hasReverse
  const ctrl = curved ? { x: mid.x + normal.x * 30, y: mid.y + normal.y * 30 } : mid
  const t1 = unit(ctrl.x - p1.x, ctrl.y - p1.y)
  const t2 = unit(ctrl.x - p2.x, ctrl.y - p2.y)
  const s = { x: p1.x + t1.x * NODE_R, y: p1.y + t1.y * NODE_R }
  const e = { x: p2.x + t2.x * (NODE_R + (directed ? 3 : 0)), y: p2.y + t2.y * (NODE_R + (directed ? 3 : 0)) }
  if (curved) {
    return {
      d: `M ${s.x} ${s.y} Q ${ctrl.x} ${ctrl.y} ${e.x} ${e.y}`,
      label: { x: 0.25 * s.x + 0.5 * ctrl.x + 0.25 * e.x, y: 0.25 * s.y + 0.5 * ctrl.y + 0.25 * e.y },
    }
  }
  // La etiqueta va al 40% del trayecto (no a la mitad) para que no se encimen donde dos aristas se cruzan.
  const at = { x: s.x + (e.x - s.x) * 0.4, y: s.y + (e.y - s.y) * 0.4 }
  return {
    d: `M ${s.x} ${s.y} L ${e.x} ${e.y}`,
    label: { x: at.x + normal.x * 11, y: at.y + normal.y * 11 },
  }
}

/**
 * Lienzo SVG del grafo.
 * mode: 'mover' (arrastrar y elegir), 'vertice' (clic en vacío agrega), 'arista' (clic en dos vértices),
 *       'borrar' (clic en vértice o arista).
 */
export default function GraphCanvas({
  vertices,
  edges,
  directed,
  weighted,
  positions,
  mode = 'mover',
  startVertex,
  highlightEdges = new Set(),
  badges = {},
  nodeStates = {},
  onMove,
  onPickNode,
  onAddVertex,
  onAddEdge,
  onRemoveEdge,
  onRemoveVertex,
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const svgRef = useRef(null)
  const drag = useRef(null)
  const [pendingFrom, setPendingFrom] = useState(null)

  const toCanvas = (event) => {
    const svg = svgRef.current
    const ctm = svg.getScreenCTM()
    if (!ctm) return { x: 0, y: 0 }
    const pt = svg.createSVGPoint()
    pt.x = event.clientX
    pt.y = event.clientY
    const p = pt.matrixTransform(ctm.inverse())
    return { x: p.x, y: p.y }
  }

  const keys = new Set(edges.map((e) => edgeKey(e.a, e.b, directed)))
  const hasReverse = (e) => directed && e.a !== e.b && keys.has(edgeKey(e.b, e.a, true))

  const onNodeDown = (event, v) => {
    event.stopPropagation()
    if (mode === 'mover') {
      drag.current = { v, moved: false, id: event.pointerId }
      svgRef.current.setPointerCapture?.(event.pointerId)
    }
  }
  const onNodeClick = (event, v) => {
    event.stopPropagation()
    if (mode === 'arista') {
      if (pendingFrom === null) setPendingFrom(v)
      else if (pendingFrom === v) setPendingFrom(null)
      else {
        onAddEdge?.(pendingFrom, v)
        setPendingFrom(null)
      }
    } else if (mode === 'borrar') {
      onRemoveVertex?.(v)
    }
  }
  const onMoveSvg = (event) => {
    if (!drag.current) return
    const c = toCanvas(event)
    const p = clampPoint(c.x, c.y)
    drag.current.moved = true
    onMove?.(drag.current.v, p.x, p.y)
  }
  const onUpSvg = () => {
    const d = drag.current
    drag.current = null
    if (!d) return
    svgRef.current.releasePointerCapture?.(d.id)
    if (!d.moved) onPickNode?.(d.v)
  }
  const onBackground = (event) => {
    if (mode === 'vertice') {
      const c = toCanvas(event)
      const p = clampPoint(c.x, c.y)
      onAddVertex?.(p.x, p.y)
    } else {
      setPendingFrom(null)
    }
  }

  const hint =
    mode === 'mover'
      ? 'Arrastra los vértices. Haz clic en uno para usarlo como origen.'
      : mode === 'vertice'
        ? 'Haz clic en un espacio vacío para agregar un vértice.'
        : mode === 'arista'
          ? pendingFrom === null
            ? 'Elige el vértice de origen de la arista.'
            : `Origen: ${pendingFrom}. Elige el vértice de destino (o vuelve a pulsar ${pendingFrom} para cancelar).`
          : 'Haz clic en un vértice o en una arista para eliminarlo.'

  return (
    <div className="graph-canvas-wrap">
      <svg
        ref={svgRef}
        className={`graph-canvas mode-${mode}`}
        viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
        role="img"
        aria-label={`Grafo ${directed ? 'dirigido' : 'no dirigido'} con ${vertices.length} vértices y ${edges.length} aristas`}
        onPointerMove={onMoveSvg}
        onPointerUp={onUpSvg}
        onPointerCancel={onUpSvg}
        onClick={onBackground}
      >
        <defs>
          {[
            ['n', COLORS.edge],
            ['h', COLORS.hot],
          ].map(([k, c]) => (
            <marker
              key={k}
              id={`${uid}-arrow-${k}`}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerUnits="userSpaceOnUse"
              markerWidth="11"
              markerHeight="11"
              orient="auto"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill={c} />
            </marker>
          ))}
        </defs>

        {edges.map((edge, i) => {
          const g = edgeGeometry(edge, positions, hasReverse(edge), directed)
          if (!g) return null
          const hot = highlightEdges.has(edgeKey(edge.a, edge.b, directed))
          return (
            <g key={`${edge.a}-${edge.b}-${i}`} className={`graph-edge ${hot ? 'hot' : ''}`}>
              {mode === 'borrar' && (
                <path
                  d={g.d}
                  fill="none"
                  stroke="transparent"
                  strokeWidth="16"
                  style={{ cursor: 'pointer' }}
                  onClick={(ev) => {
                    ev.stopPropagation()
                    onRemoveEdge?.(i)
                  }}
                />
              )}
              <path
                d={g.d}
                fill="none"
                stroke={hot ? COLORS.hot : COLORS.edge}
                strokeWidth={hot ? 3.5 : 2}
                markerEnd={directed ? `url(#${uid}-arrow-${hot ? 'h' : 'n'})` : undefined}
                style={{ pointerEvents: 'none' }}
              />
              {weighted && (
                <text
                  x={g.label.x}
                  y={g.label.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="graph-weight"
                  fill={hot ? '#92400e' : '#475569'}
                  style={{ pointerEvents: 'none' }}
                >
                  {edge.w}
                </text>
              )}
            </g>
          )
        })}

        {vertices.map((v) => {
          const p = positions[v]
          if (!p) return null
          const state = nodeStates[v]
          const isStart = v === startVertex
          const fill = isStart ? COLORS.start : state === 'visited' ? COLORS.visited : COLORS.node
          const stroke = pendingFrom === v ? COLORS.hot : state === 'visited' ? COLORS.hot : isStart ? '#1e40af' : COLORS.nodeStroke
          return (
            <g
              key={v}
              className="graph-vertex"
              transform={`translate(${p.x} ${p.y})`}
              onPointerDown={(ev) => onNodeDown(ev, v)}
              onClick={(ev) => onNodeClick(ev, v)}
              style={{ cursor: mode === 'mover' ? 'grab' : 'pointer' }}
            >
              <title>{`Vértice ${v}`}</title>
              <circle r={NODE_R} fill={fill} stroke={stroke} strokeWidth={pendingFrom === v ? 4 : 2.5} />
              <text textAnchor="middle" dominantBaseline="central" className="graph-label" fill={isStart ? '#fff' : COLORS.nodeText}>
                {v}
              </text>
              {badges[v] !== undefined && (
                <g transform={`translate(${NODE_R - 2} ${-NODE_R + 2})`}>
                  <rect
                    x={-(String(badges[v]).length * 3.6 + 5)}
                    y="-8"
                    rx="8"
                    width={String(badges[v]).length * 7.2 + 10}
                    height="16"
                    fill="#0f172a"
                  />
                  <text textAnchor="middle" dominantBaseline="central" className="graph-badge" fill="#fff">
                    {badges[v]}
                  </text>
                </g>
              )}
            </g>
          )
        })}

        {!vertices.length && (
          <text x={CANVAS_W / 2} y={CANVAS_H / 2} textAnchor="middle" className="graph-empty">
            Sin vértices. Usa «Agregar vértice» o escríbelos en el editor.
          </text>
        )}
      </svg>
      <p className="graph-hint">{hint}</p>
    </div>
  )
}
