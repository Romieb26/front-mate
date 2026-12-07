import { useEffect, useMemo, useState } from 'react'
import LabHeader from '../components/LabHeader'
import LabHelp from '../components/LabHelp'
import { startValue } from '../shared/startValue'
import SequenceChart from './SequenceChart'

export default function RecurrenceLab({ onBack, session }) {
  const [kind, setKind] = useState('Fibonacci'),
    [a, setA] = useState(startValue(session, '2')),
    [b, setB] = useState(startValue(session, '3')),
    [c, setC] = useState(startValue(session, '1')),
    [d, setD] = useState(startValue(session, '1')),
    [terms, setTerms] = useState(startValue(session, '10'))
  useEffect(() => {
    session?.onState({ kind, a, b, c, d, terms })
  }, [kind, a, b, c, d, terms])
  const count = Number(terms),
    valid = Number.isInteger(count) && count >= 1 && count <= 30
  const seq = useMemo(() => {
    if (!valid) return []
    const x = Number(a),
      y = Number(b),
      m = Number(c),
      k = Number(d),
      out = [x]
    for (let i = 1; i < count; i++) {
      if (kind === 'Fibonacci') out.push(i === 1 ? y : out[i - 1] + out[i - 2])
      else if (kind === 'Lineal') out.push(m * out[i - 1] + k)
      else out.push(out[i - 1] + m * i + k)
    }
    return out
  }, [kind, a, b, c, d, count, valid])
  return (
    <div className="logic-lab">
      <LabHeader
        onBack={onBack}
        kicker="LABORATORIO 08 · RECURRENCIAS"
        title="Explorador de relaciones de recurrencia"
        description="Define condiciones iniciales, calcula términos y observa cómo evoluciona la sucesión."
      />
      <div className="logic-workspace set-workspace">
        <section className="panel logic-editor">
          <div className="panel-head">
            <div>
              <h3>1. Define la recurrencia</h3>
              <p>Selecciona un modelo y sus parámetros.</p>
            </div>
            <span className="logic-step">MODELO</span>
          </div>
          <label className="logic-label">Tipo de recurrencia</label>
          <select
            className="logic-expression-input"
            value={kind}
            onChange={(e) => {
              setKind(e.target.value)
              session?.onEvent('operacion', { op: 'cambiar_tipo', tipo: e.target.value })
            }}
          >
            <option>Fibonacci</option>
            <option>Lineal</option>
            <option>Aritmética</option>
          </select>
          <div className="form-row">
            <label>
              Valor inicial a₀
              <input
                className="logic-expression-input"
                type="number"
                value={a}
                onChange={(e) => setA(e.target.value)}
              />
            </label>
            {kind === 'Fibonacci' && (
              <label>
                Valor inicial a₁
                <input
                  className="logic-expression-input"
                  type="number"
                  value={b}
                  onChange={(e) => setB(e.target.value)}
                />
              </label>
            )}
          </div>
          {kind !== 'Fibonacci' && (
            <>
              <label className="logic-label">Coeficiente / diferencia (c)</label>
              <input
                className="logic-expression-input"
                type="number"
                value={c}
                onChange={(e) => setC(e.target.value)}
              />
              <label className="logic-label">Constante (d)</label>
              <input
                className="logic-expression-input"
                type="number"
                value={d}
                onChange={(e) => setD(e.target.value)}
              />
            </>
          )}
          <label className="logic-label">Número de términos (1 a 30)</label>
          <input
            className="logic-expression-input"
            type="number"
            min="1"
            max="30"
            value={terms}
            onChange={(e) => setTerms(e.target.value)}
          />
          <p className="helper-note">
            {kind === 'Fibonacci'
              ? 'aₙ = aₙ₋₁ + aₙ₋₂'
              : kind === 'Lineal'
                ? 'aₙ = c · aₙ₋₁ + d'
                : 'aₙ = aₙ₋₁ + c · n + d'}
          </p>
        </section>
        <section className="panel logic-result">
          <div className="panel-head">
            <div>
              <h3>2. Secuencia calculada</h3>
              <p>Valores obtenidos de forma iterativa.</p>
            </div>
            <span className="logic-step">RESULTADOS</span>
          </div>
          {valid ? (
            <>
              <div className="sequence-grid">
                {seq.map((v, i) => (
                  <div className="sequence-item" key={i}>
                    <small>a{i}</small>
                    <b>{Number(v.toFixed(6))}</b>
                  </div>
                ))}
              </div>
              <SequenceChart
                values={seq}
                onChange={(op, valor) => session?.onEvent('operacion', { op, valor })}
              />
              <p className="helper-note">
                Se muestran {seq.length} términos. La gráfica muestra los mismos valores de la tabla; pasa el cursor sobre un punto para ver su valor.
              </p>
            </>
          ) : (
            <div className="logic-message error-message">El número de términos debe estar entre 1 y 30.</div>
          )}
        </section>
      </div>
      <LabHelp
        title="Conceptos clave"
        items={[
          'Una recurrencia define un término usando uno o varios términos anteriores.',
          'Las condiciones iniciales determinan el comienzo de la sucesión.',
          'La tabla y la gráfica permiten observar patrones de crecimiento.',
        ]}
      />
    </div>
  )
}
