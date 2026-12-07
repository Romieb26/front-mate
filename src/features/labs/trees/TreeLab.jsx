import { useEffect, useState } from 'react'
import LabHeader from '../components/LabHeader'
import LabHelp from '../components/LabHelp'
import { startValue } from '../shared/startValue'

export default function TreeLab({ onBack, session }) {
  const [values, setValues] = useState(startValue(session, '8, 3, 10, 1, 6, 14, 4, 7, 13')),
    [search, setSearch] = useState(startValue(session, '6')),
    [mode, setMode] = useState('AVL'),
    [tree, setTree] = useState(null),
    [message, setMessage] = useState('Inserta números para construir el árbol.')
  useEffect(() => {
    session?.onState({ values, mode })
  }, [values, mode])
  const height = (n) => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0)
  const rotateRight = (y) => {
    const x = y.left,
      t = x.right
    x.right = y
    y.left = t
    return x
  }
  const rotateLeft = (x) => {
    const y = x.right,
      t = y.left
    y.left = x
    x.right = t
    return y
  }
  const balance = (n) => (n ? height(n.left) - height(n.right) : 0)
  const insert = (node, key) => {
    if (!node) return { key, left: null, right: null }
    if (key < node.key) node.left = insert(node.left, key)
    else if (key > node.key) node.right = insert(node.right, key)
    else return node
    if (mode === 'AVL') {
      const b = balance(node)
      if (b > 1 && key < node.left.key) return rotateRight(node)
      if (b < -1 && key > node.right.key) return rotateLeft(node)
      if (b > 1 && key > node.left.key) {
        node.left = rotateLeft(node.left)
        return rotateRight(node)
      }
      if (b < -1 && key < node.right.key) {
        node.right = rotateRight(node.right)
        return rotateLeft(node)
      }
    }
    return node
  }
  const build = () => {
    try {
      const nums = values
        .split(/[ ,;]+/)
        .filter(Boolean)
        .map(Number)
      if (!nums.length || nums.some((n) => !Number.isFinite(n)))
        throw Error('Escribe números válidos separados por comas.')
      let root = null
      nums.forEach((n) => (root = insert(root, n)))
      setTree(root)
      setMessage(`Árbol construido con ${nums.length} valores. Los duplicados se ignoran.`)
      session?.onEvent('ejecucion', { op: 'construir', modo: mode, valores: nums })
    } catch (e) {
      setMessage(e.message)
      session?.onEvent('error', { op: 'construir', message: e.message })
    }
  }
  const walk = (n, type, out = []) => {
    if (!n) return out
    if (type === 'Preorden') out.push(n.key)
    walk(n.left, type, out)
    if (type === 'Inorden') out.push(n.key)
    walk(n.right, type, out)
    if (type === 'Postorden') out.push(n.key)
    return out
  }
  const find = (n, k) => (!n ? false : n.key === k ? true : k < n.key ? find(n.left, k) : find(n.right, k))
  const removeNode = (node, key) => {
    if (!node) return null
    if (key < node.key) node.left = removeNode(node.left, key)
    else if (key > node.key) node.right = removeNode(node.right, key)
    else {
      if (!node.left) return node.right
      if (!node.right) return node.left
      let successor = node.right
      while (successor.left) successor = successor.left
      node.key = successor.key
      node.right = removeNode(node.right, successor.key)
    }
    if (mode === 'AVL') {
      const b = balance(node)
      if (b > 1 && balance(node.left) >= 0) return rotateRight(node)
      if (b > 1 && balance(node.left) < 0) {
        node.left = rotateLeft(node.left)
        return rotateRight(node)
      }
      if (b < -1 && balance(node.right) <= 0) return rotateLeft(node)
      if (b < -1 && balance(node.right) > 0) {
        node.right = rotateRight(node.right)
        return rotateLeft(node)
      }
    }
    return node
  }
  const removeValue = () => {
    const k = Number(search)
    if (!Number.isFinite(k) || !search.trim()) {
      setMessage('Escribe un valor numérico para eliminar.')
      session?.onEvent('error', { op: 'eliminar', message: 'valor no numérico' })
      return
    }
    if (!tree || !find(tree, k)) {
      setMessage(`El valor ${k} no existe en el árbol.`)
      session?.onEvent('error', { op: 'eliminar', message: 'el valor no existe', valor: k })
      return
    }
    setTree(removeNode(tree, k))
    setMessage(`Se eliminó ${k}; el árbol se ajustó según el modo seleccionado.`)
    session?.onEvent('operacion', { op: 'eliminar', valor: k, modo: mode })
  }
  const searchValue = () => {
    if (search.trim() === '' || !Number.isFinite(Number(search))) {
      setMessage('Escribe un número para buscar.')
      session?.onEvent('error', { op: 'buscar', message: 'valor no numérico' })
      return
    }
    const found = find(tree, Number(search))
    setMessage(found ? `El ${search} sí está en el árbol.` : `El ${search} no se encontró.`)
    session?.onEvent('operacion', { op: 'buscar', valor: Number(search), encontrado: found })
  }
  const render = (n) =>
    n ? (
      <div className="tree-node-wrap">
        <div className="graph-node tree-node">
          {n.key}
          <small>{mode === 'AVL' ? `BF ${balance(n)}` : ''}</small>
        </div>
        {(n.left || n.right) && (
          <div className="tree-children">
            <div>{n.left ? render(n.left) : <span className="tree-empty">·</span>}</div>
            <div>{n.right ? render(n.right) : <span className="tree-empty">·</span>}</div>
          </div>
        )}
      </div>
    ) : null
  return (
    <div className="logic-lab">
      <LabHeader
        onBack={onBack}
        kicker="LABORATORIO 06 · ÁRBOLES"
        title="Constructor de árboles binarios"
        description="Inserta valores, busca elementos y observa los recorridos y el balance del árbol."
      />
      <div className="logic-workspace set-workspace">
        <section className="panel logic-editor">
          <div className="panel-head">
            <div>
              <h3>1. Datos del árbol</h3>
              <p>Valores numéricos separados por comas.</p>
            </div>
            <span className="logic-step">EDITOR</span>
          </div>
          <label className="logic-label">Valores</label>
          <textarea
            className="logic-expression-input"
            rows={3}
            value={values}
            onChange={(e) => setValues(e.target.value)}
          />
          <label className="logic-label">Tipo de inserción</label>
          <select
            className="logic-expression-input"
            value={mode}
            onChange={(e) => {
              setMode(e.target.value)
              session?.onEvent('operacion', { op: 'cambiar_modo', modo: e.target.value })
            }}
          >
            <option>AVL</option>
            <option>ABB</option>
          </select>
          <button className="primary-btn" onClick={build}>
            Construir árbol
          </button>
          <label className="logic-label">Buscar o eliminar valor</label>
          <input
            className="logic-expression-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Ej. 6"
          />
          <button className="outline-btn" onClick={searchValue}>
            Buscar
          </button>
          <button className="outline-btn" onClick={removeValue}>
            Eliminar valor
          </button>
          <div className="logic-message">{message}</div>
          {tree && (
            <div className="relation-preview">
              <b>Resultado de búsqueda</b>
              <span>
                {search.trim() !== '' && Number.isFinite(Number(search))
                  ? find(tree, Number(search))
                    ? `El ${search} sí está en el árbol.`
                    : `El ${search} no se encontró.`
                  : 'Escribe un número para buscar.'}
              </span>
              <small>
                Altura: {height(tree)} niveles ·{' '}
                {mode === 'AVL' ? 'Balance AVL automático' : 'Árbol binario de búsqueda'}
              </small>
            </div>
          )}
        </section>
        <section className="panel logic-result">
          <div className="panel-head">
            <div>
              <h3>2. Visualización</h3>
              <p>Los nodos muestran su factor de balance cuando usas AVL.</p>
            </div>
            <span className="logic-step">ÁRBOL</span>
          </div>
          {tree ? (
            <div className="tree-canvas">{render(tree)}</div>
          ) : (
            <p className="helper-note">Construye el árbol para visualizar sus nodos.</p>
          )}
          {tree && (
            <>
              <div className="logic-tabs">
                <span className="selected">Recorridos</span>
              </div>
              <div className="relation-classification">
                {['Preorden', 'Inorden', 'Postorden'].map((t) => (
                  <div key={t}>
                    <small>{t}</small>
                    <b>{walk(tree, t).join(' → ')}</b>
                  </div>
                ))}
              </div>
              <p className="helper-note">
                El árbol se reconstruye con los valores del editor. En modo AVL se aplican rotaciones simples y dobles
                durante la inserción para mantener el balance.
              </p>
            </>
          )}
        </section>
      </div>
      <LabHelp
        title="Conceptos clave"
        items={[
          'ABB: los menores van a la izquierda y los mayores a la derecha.',
          'AVL: árbol binario de búsqueda autoequilibrado.',
          'Factor de balance: altura izquierda menos altura derecha.',
          'Recorridos: preorden, inorden y postorden.',
        ]}
      />
    </div>
  )
}
