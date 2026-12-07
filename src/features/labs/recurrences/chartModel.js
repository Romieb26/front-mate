// Escalas y marcas de los ejes de la gráfica de recurrencias (sin React).

const niceNum = (range, round) => {
  const exp = Math.floor(Math.log10(range))
  const f = range / 10 ** exp
  let nf
  if (round) nf = f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10
  else nf = f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10
  return nf * 10 ** exp
}

/** Marcas "redondas" para un eje lineal que cubra [min, max]. */
export function niceTicks(min, max, count = 5) {
  if (!(max > min)) max = min + 1
  const step = niceNum(niceNum(max - min, false) / (count - 1), true)
  const lo = Math.floor(min / step) * step
  const hi = Math.ceil(max / step) * step
  const decimals = Math.max(0, -Math.floor(Math.log10(step)))
  const ticks = []
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(Number(v.toFixed(decimals)))
  return { ticks, lo: ticks[0], hi: ticks[ticks.length - 1] }
}

/** Marcas para un eje logarítmico (potencias de 10); requiere valores positivos. */
export function logTicks(min, max) {
  let lo = Math.floor(Math.log10(min))
  let hi = Math.ceil(Math.log10(max))
  if (hi === lo) hi = lo + 1
  const stride = Math.max(1, Math.ceil((hi - lo) / 6))
  const ticks = []
  for (let e = lo; e <= hi; e += stride) ticks.push(10 ** e)
  if (ticks[ticks.length - 1] < 10 ** hi) ticks.push(10 ** (lo + stride * ticks.length))
  return { ticks, lo: Math.log10(ticks[0]), hi: Math.log10(ticks[ticks.length - 1]) }
}

/** Escala de la gráfica: dominio, marcas y función valor → fracción vertical (0 abajo, 1 arriba). */
export function buildScale(values, log) {
  if (log) {
    const { ticks, lo, hi } = logTicks(Math.min(...values), Math.max(...values))
    return { ticks, baseline: 0, toFrac: (v) => (Math.log10(v) - lo) / (hi - lo), log: true }
  }
  const { ticks, lo, hi } = niceTicks(Math.min(0, ...values), Math.max(0, ...values))
  return { ticks, baseline: (0 - lo) / (hi - lo), toFrac: (v) => (v - lo) / (hi - lo), log: false }
}

export const canUseLog = (values) => values.length > 0 && values.every((v) => v > 0)

const compact = new Intl.NumberFormat('es', { notation: 'compact', maximumFractionDigits: 2 })
export const formatTick = (v) => (Math.abs(v) >= 10000 ? compact.format(v) : String(Number(v.toPrecision(6))))
export const formatValue = (v) => String(Number(v.toFixed(6)))
