import { useState } from 'react'
import { buildScale, canUseLog, formatTick, formatValue } from './chartModel'

const W = 600
const H = 290
const M = { l: 58, r: 16, t: 18, b: 40 }
const IW = W - M.l - M.r
const IH = H - M.t - M.b

/**
 * Gráfica de la sucesión a₀…aₙ: líneas o barras, escala lineal o logarítmica y valor al pasar el cursor.
 * Los datos son los mismos que se muestran en la tabla; la gráfica no calcula nada por su cuenta.
 */
export default function SequenceChart({ values, onChange }) {
  const [kind, setKind] = useState('line')
  const [log, setLog] = useState(false)
  const [hover, setHover] = useState(null)

  const n = values.length
  if (!values.every(Number.isFinite))
    return <p className="helper-note">Los valores son demasiado grandes para graficarse. Reduce los coeficientes o los términos.</p>
  const logOk = canUseLog(values)
  const useLog = log && logOk
  const scale = buildScale(values, useLog)
  const band = IW / n
  const cx = (i) => M.l + (i + 0.5) * band
  const cy = (v) => M.t + IH * (1 - Math.min(1, Math.max(0, scale.toFrac(v))))
  const baseY = M.t + IH * (1 - scale.baseline)
  const every = n > 24 ? 3 : n > 12 ? 2 : 1

  const move = (event) => {
    const svg = event.currentTarget
    const ctm = svg.getScreenCTM()
    if (!ctm) return
    const pt = svg.createSVGPoint()
    pt.x = event.clientX
    pt.y = event.clientY
    const x = pt.matrixTransform(ctm.inverse()).x
    setHover(Math.min(n - 1, Math.max(0, Math.floor((x - M.l) / band))))
  }

  const tipText = hover === null ? '' : `a${hover} = ${formatValue(values[hover])}`
  const tipW = tipText.length * 7 + 16
  const tipX = hover === null ? 0 : Math.min(W - M.r - tipW, Math.max(M.l, cx(hover) - tipW / 2))
  const tipY = hover === null ? 0 : Math.max(2, cy(values[hover]) - 34)

  return (
    <div className="sequence-chart">
      <div className="sequence-chart-controls">
        {[
          ['line', 'Líneas'],
          ['bars', 'Barras'],
        ].map(([key, label]) => (
          <button
            key={key}
            className={'outline-btn ' + (kind === key ? 'selected' : '')}
            onClick={() => {
              setKind(key)
              onChange?.('tipo_grafica', key)
            }}
          >
            {label}
          </button>
        ))}
        <button
          className={'outline-btn ' + (useLog ? 'selected' : '')}
          disabled={!logOk}
          title={logOk ? 'Escala logarítmica' : 'La escala logarítmica requiere que todos los términos sean positivos'}
          onClick={() => {
            setLog(!log)
            onChange?.('escala', !log ? 'logaritmica' : 'lineal')
          }}
        >
          Escala log
        </button>
      </div>
      <svg
        className="sequence-svg"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Gráfica de los primeros ${n} términos de la sucesión`}
        onPointerMove={move}
        onPointerLeave={() => setHover(null)}
      >
        {scale.ticks.map((t) => {
          const y = cy(t)
          return (
            <g key={t}>
              <line x1={M.l} x2={W - M.r} y1={y} y2={y} stroke={t === 0 && !useLog ? '#64748b' : '#e2e8f0'} strokeWidth={t === 0 && !useLog ? 1.5 : 1} />
              <text x={M.l - 8} y={y} textAnchor="end" dominantBaseline="central" className="chart-tick">
                {formatTick(t)}
              </text>
            </g>
          )
        })}
        <line x1={M.l} x2={M.l} y1={M.t} y2={M.t + IH} stroke="#94a3b8" />
        {values.map((v, i) =>
          i % every === 0 ? (
            <text key={i} x={cx(i)} y={M.t + IH + 16} textAnchor="middle" className="chart-tick">
              {i}
            </text>
          ) : null,
        )}
        <text x={M.l + IW / 2} y={H - 6} textAnchor="middle" className="chart-axis">
          n (índice del término)
        </text>
        <text x={14} y={M.t + IH / 2} textAnchor="middle" className="chart-axis" transform={`rotate(-90 14 ${M.t + IH / 2})`}>
          {useLog ? 'aₙ (escala log)' : 'aₙ'}
        </text>

        {hover !== null && (
          <line x1={cx(hover)} x2={cx(hover)} y1={M.t} y2={M.t + IH} stroke="#93c5fd" strokeDasharray="4 3" />
        )}

        {kind === 'bars' &&
          values.map((v, i) => {
            const y = cy(v)
            const bw = Math.min(30, band * 0.7)
            return (
              <rect
                key={i}
                x={cx(i) - bw / 2}
                y={Math.min(y, baseY)}
                width={bw}
                height={Math.max(1.5, Math.abs(baseY - y))}
                rx="3"
                fill={hover === i ? '#1d4ed8' : v < 0 ? '#f97316' : '#3b82f6'}
              >
                <title>{`a${i} = ${formatValue(v)}`}</title>
              </rect>
            )
          })}

        {kind === 'line' && (
          <>
            <polyline
              fill="none"
              stroke="#2563eb"
              strokeWidth="2.5"
              strokeLinejoin="round"
              points={values.map((v, i) => `${cx(i)},${cy(v)}`).join(' ')}
            />
            {values.map((v, i) => (
              <circle key={i} cx={cx(i)} cy={cy(v)} r={hover === i ? 6 : 3.5} fill={hover === i ? '#1d4ed8' : '#fff'} stroke="#2563eb" strokeWidth="2">
                <title>{`a${i} = ${formatValue(v)}`}</title>
              </circle>
            ))}
          </>
        )}

        {hover !== null && (
          <g style={{ pointerEvents: 'none' }}>
            <rect x={tipX} y={tipY} width={tipW} height="24" rx="6" fill="#0f172a" />
            <text x={tipX + tipW / 2} y={tipY + 12} textAnchor="middle" dominantBaseline="central" className="chart-tip">
              {tipText}
            </text>
          </g>
        )}
      </svg>
    </div>
  )
}
