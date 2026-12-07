// Modelo del circuito de compuertas (sin React).
// Convierte el árbol sintáctico de `logicEngine` en compuertas AND, OR, NOT y XNOR, lo evalúa para
// una combinación de entradas y calcula dónde dibujar cada elemento.
import { parseLogic } from '../shared/logicEngine'

export const TERM_W = 34
export const TERM_H = 24
const PAD = 12
export const OUT_R = 16

/**
 * Árbol del circuito.
 *  - var / const: terminales de entrada.
 *  - not, and, or, xnor: compuertas. A → B se dibuja como (¬A) ∨ B, y A ↔ B como XNOR.
 * Con `flatten`, las cadenas de ∧ o de ∨ se agrupan en una sola compuerta de varias entradas
 * (útil para la suma de productos simplificada).
 */
export function buildCircuit(ast, { flatten = false } = {}) {
  const flat = (n, op) => (n.type === 'binary' && n.op === op ? [...flat(n.left, op), ...flat(n.right, op)] : [n])
  const conv = (n) => {
    if (n.type === 'variable') return { kind: 'var', name: n.name }
    if (n.type === 'constant') return { kind: 'const', value: n.value }
    if (n.type === 'not') return { kind: 'not', children: [conv(n.child)] }
    if (n.op === '→') return { kind: 'or', implies: true, children: [{ kind: 'not', children: [conv(n.left)] }, conv(n.right)] }
    if (n.op === '↔') return { kind: 'xnor', children: [conv(n.left), conv(n.right)] }
    const kind = n.op === '∧' ? 'and' : 'or'
    const parts = flatten ? [...flat(n.left, n.op), ...flat(n.right, n.op)] : [n.left, n.right]
    return { kind, children: parts.map(conv) }
  }
  return conv(ast)
}

/** Valor de salida de un nodo del circuito para unas entradas {P: true, Q: false}. */
export function evalCircuit(node, inputs) {
  switch (node.kind) {
    case 'var':
      return !!inputs[node.name]
    case 'const':
      return node.value
    case 'not':
      return !evalCircuit(node.children[0], inputs)
    case 'and':
      return node.children.every((c) => evalCircuit(c, inputs))
    case 'or':
      return node.children.some((c) => evalCircuit(c, inputs))
    default: {
      const [a, b] = node.children.map((c) => evalCircuit(c, inputs))
      return a === b
    }
  }
}

/** Interpreta el texto de la forma simplificada que produce `minimizeBoolean`. */
export function parseSimplified(text) {
  const t = (text || '').trim()
  if (!t) return null
  try {
    if (t.startsWith('0 ')) return parseLogic('0')
    if (t.startsWith('1 (') || t === '1') return parseLogic('1')
    return parseLogic(t)
  } catch {
    return null
  }
}

/** Tamaño del cuerpo de una compuerta. `w` incluye la burbuja de negación si la hay. */
export function gateSize(node) {
  const n = node.children.length
  if (node.kind === 'not') return { w: 46, h: 30 }
  if (node.kind === 'xnor') return { w: 66, h: 44 }
  return { w: 56, h: n === 2 ? 44 : 18 * (n + 1) }
}

/** Ancho (en x) que la curva trasera de OR/XNOR se mete en el cuerpo a la altura `y` de su alto `h`. */
function backInset(kind, y, h) {
  if (kind !== 'or' && kind !== 'xnor') return 0
  const t = y / h
  return 28 * t * (1 - t) - (kind === 'xnor' ? 6 : 0)
}

/**
 * Distribución en árbol: la salida va a la derecha y cada nivel de compuertas se coloca a la izquierda
 * del anterior. Cada aparición de una variable es una entrada propia junto a su compuerta, así los
 * cables nunca atraviesan otras compuertas.
 */
export function layoutCircuit(root, { colW = 100, slot = 44 } = {}) {
  let slotIndex = 0
  let maxDepth = 0
  const items = []
  const walk = (node, depth) => {
    maxDepth = Math.max(maxDepth, depth)
    const item = { node, depth, children: [] }
    items.push(item)
    if (!node.children) {
      item.y = slotIndex * slot + slot / 2 + PAD
      slotIndex++
      return item
    }
    item.children = node.children.map((c) => walk(c, depth + 1))
    item.y = (item.children[0].y + item.children[item.children.length - 1].y) / 2
    return item
  }
  const rootItem = walk(root, 0)
  const outX0 = PAD + TERM_W + maxDepth * colW
  const wires = []
  items.forEach((item) => {
    item.outX = outX0 - item.depth * colW
  })
  items.forEach((item) => {
    if (!item.node.children) return
    const { w, h } = gateSize(item.node)
    item.w = w
    item.h = h
    item.inX = item.outX - w
    const n = item.children.length
    item.children.forEach((child, i) => {
      const dy = (h * (i + 1)) / (n + 1)
      const y2 = item.y - h / 2 + dy
      const x2 = item.inX + backInset(item.node.kind, dy, h)
      const x1 = child.outX
      const xm = (x1 + x2) / 2
      wires.push({ child, d: `M ${x1} ${child.y} H ${xm} V ${y2} H ${x2}` })
    })
  })
  const outputX = outX0 + 56
  return {
    items,
    wires,
    rootItem,
    outX0,
    outputX,
    width: outputX + OUT_R + PAD,
    height: Math.max(slotIndex * slot, 1) + PAD * 2,
  }
}

/** Número de fila de la tabla de verdad (0 = todo falso) para unas entradas; coincide con BooleanLab. */
export function truthRowIndex(vars, inputs) {
  return vars.reduce((acc, v, j) => acc + (inputs[v] ? 1 << (vars.length - j - 1) : 0), 0)
}
