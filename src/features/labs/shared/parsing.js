/** Lista separada por comas, sin vacíos ni repetidos. Usada por conjuntos, relaciones, funciones y grafos. */
export function parseList(text) {
  return [
    ...new Set(
      text
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean),
    ),
  ]
}
