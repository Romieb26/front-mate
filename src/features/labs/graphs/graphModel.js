// Funciones puras del laboratorio de grafos (sin React): distribución, recorridos, rutas mínimas
// y edición del texto de vértices y aristas. El lienzo SVG y el texto siempre describen el mismo grafo:
// el texto es la fuente de verdad (es lo que se guarda como respuesta) y el lienzo lo edita.
import { parseList } from '../shared/parsing'

export const CANVAS_W = 600
export const CANVAS_H = 380
export const NODE_R = 20

/** Formato de una arista en el texto: A-B o A-B:3 */
export const EDGE_RE = /^([^\s-]+)\s*-\s*([^:\s]+)(?::\s*(-?\d+(?:\.\d+)?))?$/

/** Clave de una arista: en dirigidos importa el orden, en no dirigidos no. */
export const edgeKey = (a, b, directed) => (directed ? `${a}>${b}` : [a, b].sort().join('|'))

/** Distribución circular por defecto. */
export function circularLayout(vertices, w = CANVAS_W, h = CANVAS_H) {
  const cx = w / 2
  const cy = h / 2
  const radius = Math.min(w, h) / 2 - NODE_R - 26
  const out = {}
  vertices.forEach((v, i) => {
    if (vertices.length === 1) {
      out[v] = { x: cx, y: cy }
      return
    }
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / vertices.length
    out[v] = { x: cx + radius * Math.cos(angle), y: cy + radius * Math.sin(angle) }
  })
  return out
}

export const clampPoint = (x, y, w = CANVAS_W, h = CANVAS_H) => ({
  x: Math.min(w - NODE_R - 2, Math.max(NODE_R + 2, x)),
  y: Math.min(h - NODE_R - 2, Math.max(NODE_R + 2, y)),
})

/** Siguiente nombre libre: A, B, … Z, V27, V28, … */
export function nextVertexName(vertices) {
  const used = new Set(vertices)
  for (let i = 0; i < 1000; i++) {
    const name = i < 26 ? String.fromCharCode(65 + i) : `V${i + 1}`
    if (!used.has(name)) return name
  }
  return `V${vertices.length + 1}`
}

const splitEdges = (text) =>
  text
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean)

export function addVertexText(verticesText, name) {
  return [...parseList(verticesText), name].join(', ')
}

export function addEdgeText(edgesText, a, b, weighted, weight) {
  const token = `${a}-${b}${weighted ? `:${weight}` : ''}`
  const raw = splitEdges(edgesText)
  raw.push(token)
  return raw.join(', ')
}

/** Quita la arista número `index` (en el orden en que está escrita en el texto). */
export function removeEdgeText(edgesText, index) {
  const raw = splitEdges(edgesText)
  raw.splice(index, 1)
  return raw.join(', ')
}

/** Quita un vértice y todas las aristas que lo tocan. */
export function removeVertexText(verticesText, edgesText, name) {
  const vertices = parseList(verticesText).filter((v) => v !== name)
  const edges = splitEdges(edgesText).filter((token) => {
    const m = token.match(EDGE_RE)
    return !(m && (m[1] === name || m[2] === name))
  })
  return { vertices: vertices.join(', '), edges: edges.join(', ') }
}

/**
 * Recorrido BFS o DFS desde `start`. Devuelve el orden de visita y, para cada vértice visitado,
 * el vértice desde el que se descubrió (árbol del recorrido). Mantiene el mismo orden de visita
 * que usaba el laboratorio antes de dibujar el grafo.
 */
export function traverseGraph(adj, start, mode) {
  const seen = new Set()
  const order = []
  const parent = {}
  const pending = start ? [{ v: start, from: null }] : []
  while (pending.length) {
    const item = mode === 'BFS' ? pending.shift() : pending.pop()
    if (seen.has(item.v)) continue
    seen.add(item.v)
    order.push(item.v)
    if (item.from !== null) parent[item.v] = item.from
    const next = (adj[item.v] || []).map((x) => x.v).filter((x) => !seen.has(x))
    if (mode === 'DFS') next.reverse()
    next.forEach((v) => pending.push({ v, from: item.v }))
  }
  return { order, parent }
}

/** Dijkstra (pesos no negativos). Devuelve, por vértice: costo, ruta y predecesor. */
export function shortestPaths(vertices, adj, start) {
  const dist = Object.fromEntries(vertices.map((v) => [v, Infinity]))
  const previous = {}
  if (start === undefined) return vertices.map((v) => ({ v, d: Infinity, path: [], prev: undefined }))
  dist[start] = 0
  const pending = new Set(vertices)
  while (pending.size) {
    const u = [...pending].sort((a, b) => dist[a] - dist[b])[0]
    pending.delete(u)
    if (dist[u] === Infinity) break
    for (const { v, w } of adj[u] || [])
      if (dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w
        previous[v] = u
      }
  }
  return vertices.map((v) => {
    const path = []
    let current = v
    if (Number.isFinite(dist[v]))
      while (current !== undefined) {
        path.unshift(current)
        current = previous[current]
      }
    return { v, d: dist[v], path, prev: previous[v] }
  })
}

/** Pares consecutivos de una ruta: [A,B,C] → [[A,B],[B,C]]. */
export const pathPairs = (path) => path.slice(1).map((v, i) => [path[i], v])
