import { useMemo, useState } from 'react'
import { evaluateLogic } from '../shared/logicEngine'
import LogicTree from '../shared/LogicTree'
import {
  OUT_R,
  TERM_H,
  TERM_W,
  buildCircuit,
  evalCircuit,
  layoutCircuit,
  parseSimplified,
  truthRowIndex,
} from './circuitModel'

const ON = { wire: '#16a34a', fill: '#dcfce7', stroke: '#16a34a', text: '#14532d' }
const OFF = { wire: '#94a3b8', fill: '#f1f5f9', stroke: '#64748b', text: '#334155' }
const tone = (v) => (v ? ON : OFF)
const SYMBOL = { not: '¬', and: '∧', or: '∨', xnor: '↔' }

function gateOutline(kind, h) {
  const m = h / 2
  if (kind === 'and') return `M0 0 H28 A28 ${m} 0 0 1 28 ${h} H0 Z`
  if (kind === 'not') return `M0 0 L36 ${m} L0 ${h} Z`
  return `M0 0 Q 22 0 56 ${m} Q 22 ${h} 0 ${h} Q 14 ${m} 0 0 Z`
}

function Gate({ item, value }) {
  const { kind } = item.node
  const c = tone(value)
  const bubbleX = kind === 'not' ? 41 : 61
  return (
    <g transform={`translate(${item.inX} ${item.y - item.h / 2})`}>
      <title>{`Compuerta ${kind.toUpperCase()}: salida ${value ? 1 : 0}${item.node.implies ? ' (A → B se dibuja como ¬A ∨ B)' : ''}`}</title>
      <path d={gateOutline(kind, item.h)} fill={c.fill} stroke={c.stroke} strokeWidth="2" />
      {kind === 'xnor' && <path d={`M-6 0 Q 8 ${item.h / 2} -6 ${item.h}`} fill="none" stroke={c.stroke} strokeWidth="2" />}
      {(kind === 'not' || kind === 'xnor') && (
        <circle cx={bubbleX} cy={item.h / 2} r="5" fill="#fff" stroke={c.stroke} strokeWidth="2" />
      )}
      <text
        x={kind === 'not' ? 12 : kind === 'and' ? 22 : 24}
        y={item.h / 2}
        textAnchor="middle"
        dominantBaseline="central"
        className="circuit-symbol"
        fill={c.text}
      >
        {SYMBOL[kind]}
      </text>
    </g>
  )
}

function Terminal({ item, value, onToggle }) {
  const { node } = item
  const c = tone(value)
  const isVar = node.kind === 'var'
  const label = isVar ? node.name : node.value ? '1' : '0'
  const toggle = () => isVar && onToggle(node.name)
  return (
    <g
      transform={`translate(${item.outX - TERM_W} ${item.y - TERM_H / 2})`}
      className={isVar ? 'circuit-input' : ''}
      role={isVar ? 'button' : undefined}
      tabIndex={isVar ? 0 : undefined}
      aria-label={isVar ? `Entrada ${label}, valor ${value ? 1 : 0}. Pulsa para cambiar.` : undefined}
      onClick={toggle}
      onKeyDown={(e) => {
        if (isVar && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault()
          toggle()
        }
      }}
    >
      <title>{isVar ? `${label} = ${value ? 1 : 0} (clic para cambiar)` : `Constante ${label}`}</title>
      <rect width={TERM_W} height={TERM_H} rx="6" fill={c.fill} stroke={c.stroke} strokeWidth="2" />
      <text x={TERM_W / 2 - 5} y={TERM_H / 2} textAnchor="middle" dominantBaseline="central" className="circuit-term" fill={c.text}>
        {label}
      </text>
      <text x={TERM_W - 8} y={TERM_H / 2} textAnchor="middle" dominantBaseline="central" className="circuit-bit" fill={c.text}>
        {value ? 1 : 0}
      </text>
    </g>
  )
}

function CircuitSvg({ root, inputs, onToggle }) {
  const layout = useMemo(() => layoutCircuit(root), [root])
  const value = (node) => evalCircuit(node, inputs)
  const out = value(layout.rootItem.node)
  const oc = tone(out)
  return (
    <div className="circuit-scroll">
      <svg
        className="circuit-svg"
        width={layout.width}
        height={layout.height}
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        role="img"
        aria-label="Circuito de compuertas lógicas"
      >
        {layout.wires.map((w, i) => {
          const on = value(w.child.node)
          return (
            <path key={i} d={w.d} fill="none" stroke={tone(on).wire} strokeWidth={on ? 3 : 2} strokeLinejoin="round" />
          )
        })}
        <path
          d={`M ${layout.outX0} ${layout.rootItem.y} H ${layout.outputX - OUT_R}`}
          fill="none"
          stroke={oc.wire}
          strokeWidth={out ? 3 : 2}
        />
        {layout.items.map((item, i) =>
          item.node.children ? (
            <Gate key={i} item={item} value={value(item.node)} />
          ) : (
            <Terminal key={i} item={item} value={value(item.node)} onToggle={onToggle} />
          ),
        )}
        <g>
          <title>{`Salida Y = ${out ? 1 : 0}`}</title>
          <circle cx={layout.outputX} cy={layout.rootItem.y} r={OUT_R} fill={oc.fill} stroke={oc.stroke} strokeWidth="2.5" />
          <text x={layout.outputX} y={layout.rootItem.y - 4} textAnchor="middle" dominantBaseline="central" className="circuit-term" fill={oc.text}>
            Y
          </text>
          <text x={layout.outputX} y={layout.rootItem.y + 7} textAnchor="middle" dominantBaseline="central" className="circuit-bit" fill={oc.text}>
            {out ? 1 : 0}
          </text>
        </g>
      </svg>
    </div>
  )
}

/**
 * Representación del circuito de la expresión (y de su forma simplificada) con entradas interactivas.
 * El circuito siempre se verifica contra el motor de evaluación: el resultado matemático es el de la tabla.
 */
export default function CircuitPanel({ ast, minimized, session }) {
  const [view, setView] = useState('original')
  const [inputs, setInputs] = useState({})
  const values = Object.fromEntries(ast.vars.map((v) => [v, !!inputs[v]]))

  const original = useMemo(() => buildCircuit(ast.tree), [ast])
  const simplifiedTree = useMemo(() => parseSimplified(minimized), [minimized])
  const simplified = useMemo(
    () => (simplifiedTree ? buildCircuit(simplifiedTree, { flatten: true }) : null),
    [simplifiedTree],
  )
  const root = view === 'simplified' ? simplified : original

  const expected = evaluateLogic(ast.tree, values)
  const actual = root ? evalCircuit(root, values) : null
  const row = truthRowIndex(ast.vars, values)

  const toggle = (name) => {
    const next = !values[name]
    setInputs({ ...values, [name]: next })
    session?.onEvent('operacion', { op: 'circuito_entrada', variable: name, valor: next })
  }
  const changeView = (v) => {
    setView(v)
    session?.onEvent('operacion', { op: 'ver_circuito', vista: v })
  }

  return (
    <div className="logic-tree-wrap circuit-panel">
      <b>Representación mediante circuitos</b>
      <div className="logic-tabs">
        {[
          ['original', 'Circuito de la expresión'],
          ['simplified', 'Circuito simplificado'],
          ['tree', 'Árbol estructural'],
        ].map(([key, label]) => (
          <button key={key} className={view === key ? 'selected' : ''} onClick={() => changeView(key)}>
            {label}
          </button>
        ))}
      </div>

      {view === 'tree' ? (
        <div className="logic-tree-scroll">
          <LogicTree node={ast.tree} />
        </div>
      ) : (
        <>
          <div className="circuit-inputs" role="group" aria-label="Valores de entrada">
            <small>Entradas (también puedes pulsar los recuadros del circuito):</small>
            {ast.vars.map((v) => (
              <button
                key={v}
                className={'outline-btn circuit-toggle ' + (values[v] ? 'on' : '')}
                aria-pressed={values[v]}
                onClick={() => toggle(v)}
              >
                {v} = {values[v] ? 1 : 0}
              </button>
            ))}
          </div>
          {root ? (
            <>
              <CircuitSvg root={root} inputs={values} onToggle={toggle} />
              <p className={'circuit-check ' + (expected === actual ? 'ok' : 'bad')}>
                {expected === actual
                  ? `✓ Con estas entradas (fila ${row + 1} de la tabla) el circuito da ${actual ? 'V (1)' : 'F (0)'}, igual que la tabla de verdad.`
                  : '✗ El circuito no coincide con la tabla de verdad en esta fila.'}
              </p>
            </>
          ) : (
            <p className="helper-note">No se pudo dibujar la forma simplificada de esta expresión.</p>
          )}
          <p className="helper-note">
            {view === 'simplified'
              ? 'Suma de productos simplificada: cada término es una compuerta AND y todos se unen con una OR.'
              : 'Cada aparición de una variable se dibuja como una entrada; todas valen lo mismo. A → B se dibuja como ¬A ∨ B.'}{' '}
            Verde = 1, gris = 0.
          </p>
        </>
      )}
    </div>
  )
}
