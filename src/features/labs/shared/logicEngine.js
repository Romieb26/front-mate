// Motor de lógica proposicional (sin React): tokenizador, parser, variables y evaluación.
// Lo usan los laboratorios de Lógica proposicional y Álgebra booleana.

function tokenizeLogic(source) {
  const tokens = []
  let i = 0
  while (i < source.length) {
    const rest = source.slice(i)
    if (/^\s+/.test(rest)) {
      i += rest.match(/^\s+/)[0].length
      continue
    }
    const op = rest.match(/^(<->|<=>|->|=>|[()!~¬∧&*∨|+→↔])/)
    if (op) {
      let v = op[0]
      if (v === '! ' || v === '!') v = '¬'
      if (v === '~') v = '¬'
      if (v === '&' || v === '*') v = '∧'
      if (v === '|' || v === '+') v = '∨'
      if (v === '->' || v === '=>') v = '→'
      if (v === '<->' || v === '<=>') v = '↔'
      tokens.push(v)
      i += op[0].length
      continue
    }
    const atom = rest.match(/^[A-Za-z][A-Za-z0-9_]*/)
    if (atom) {
      const v = atom[0]
      tokens.push(/^(true|verdadero)$/i.test(v) ? '1' : /^(false|falso)$/i.test(v) ? '0' : v.toUpperCase())
      i += v.length
      continue
    }
    if (rest[0] === '1' || rest[0] === '0') {
      tokens.push(rest[0])
      i++
      continue
    }
    throw new Error(`Símbolo no reconocido cerca de: ${rest.slice(0, 8)}`)
  }
  return tokens
}

export function parseLogic(source) {
  const tokens = tokenizeLogic(source)
  let pos = 0
  const precedence = { '↔': 1, '→': 2, '∨': 3, '∧': 4 }
  function primary() {
    const t = tokens[pos++]
    if (t === '¬') return { type: 'not', child: primary() }
    if (t === '(') {
      const node = expression(1)
      if (tokens[pos++] !== ')') throw new Error('Falta cerrar un paréntesis.')
      return node
    }
    if (t === undefined) throw new Error('La expresión está incompleta.')
    if (t === '0' || t === '1') return { type: 'constant', value: t === '1' }
    if (/^[A-Z][A-Z0-9_]*$/.test(t)) return { type: 'variable', name: t }
    throw new Error(`Se esperaba una variable o paréntesis, no "${t}".`)
  }
  function expression(min) {
    let left = primary()
    while (pos < tokens.length) {
      const op = tokens[pos],
        p = precedence[op]
      if (!p || p < min) break
      pos++
      const right = expression(p + (op === '→' || op === '↔' ? 0 : 1))
      left = { type: 'binary', op, left, right }
    }
    return left
  }
  if (!tokens.length) throw new Error('Escribe una expresión lógica.')
  const ast = expression(1)
  if (pos < tokens.length) throw new Error(`No se esperaba "${tokens[pos]}".`)
  return ast
}

export function logicVariables(ast, set = new Set()) {
  if (ast.type === 'variable') set.add(ast.name)
  if (ast.type === 'not') logicVariables(ast.child, set)
  if (ast.type === 'binary') {
    logicVariables(ast.left, set)
    logicVariables(ast.right, set)
  }
  return [...set].sort()
}

export function evaluateLogic(ast, values) {
  if (ast.type === 'constant') return ast.value
  if (ast.type === 'variable') return !!values[ast.name]
  if (ast.type === 'not') return !evaluateLogic(ast.child, values)
  const a = evaluateLogic(ast.left, values),
    b = evaluateLogic(ast.right, values)
  if (ast.op === '∧') return a && b
  if (ast.op === '∨') return a || b
  if (ast.op === '→') return !a || b
  return a === b
}
