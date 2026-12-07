export function parseRelationPairs(source) {
  const pairs = []
  const pattern = /\(\s*([^,()]+?)\s*,\s*([^,()]+?)\s*\)/g
  let match
  while ((match = pattern.exec(source)) !== null) {
    pairs.push([match[1].trim(), match[2].trim()])
  }
  const residue = source.replace(pattern, '').replace(/[\s,;]/g, '')
  if (residue) throw new Error('Usa pares ordenados con el formato (a,b), separados por comas.')
  return pairs.filter(([a, b]) => a && b)
}
