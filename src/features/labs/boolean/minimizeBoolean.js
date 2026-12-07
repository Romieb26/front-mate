export function minimizeBoolean(vars, rows) {
  const minterms = rows.map((r, i) => (r.result ? i : null)).filter((x) => x !== null)
  if (!minterms.length) return '0 (Falso)'
  if (minterms.length === rows.length) return '1 (Verdadero)'
  let current = minterms.map((n) => n.toString(2).padStart(vars.length, '0')),
    primes = new Set()
  while (current.length) {
    const used = new Set(),
      next = new Set()
    for (let i = 0; i < current.length; i++)
      for (let j = i + 1; j < current.length; j++) {
        let diff = -1,
          count = 0
        for (let k = 0; k < vars.length; k++)
          if (current[i][k] !== current[j][k]) {
            diff = k
            count++
          }
        if (count === 1) {
          used.add(current[i])
          used.add(current[j])
          next.add(current[i].slice(0, diff) + '-' + current[i].slice(diff + 1))
        }
      }
    current.forEach((t) => {
      if (!used.has(t)) primes.add(t)
    })
    if (!next.size) break
    current = [...next]
  }
  const covers = (term, n) => {
    const bits = n.toString(2).padStart(vars.length, '0')
    return term.split('').every((c, i) => c === '-' || c === bits[i])
  }
  const uncovered = new Set(minterms),
    chosen = []
  while (uncovered.size) {
    let best = null,
      bestCover = []
    for (const term of primes) {
      const cover = [...uncovered].filter((n) => covers(term, n))
      if (cover.length > bestCover.length) {
        best = term
        bestCover = cover
      }
    }
    if (!best) break
    chosen.push(best)
    bestCover.forEach((n) => uncovered.delete(n))
  }
  return chosen
    .map((term) => {
      const literals = term
        .split('')
        .map((bit, i) => (bit === '-' ? null : bit === '1' ? vars[i] : `¬${vars[i]}`))
        .filter(Boolean)
      return literals.length ? `(${literals.join(' ∧ ')})` : '1'
    })
    .join(' ∨ ')
}
