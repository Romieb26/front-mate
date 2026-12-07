// Constantes de dominio compartidas por toda la aplicación.

export const ROLE_LABEL = { admin: 'Administrador', docente: 'Docente', estudiante: 'Estudiante' }
export const ROLE_KEY = Object.fromEntries(Object.entries(ROLE_LABEL).map(([key, label]) => [label, key]))

// Los 9 laboratorios: clave de la API → nombre visible.
export const LAB_LABEL = {
  logica: 'Lógica proposicional',
  conjuntos: 'Teoría de conjuntos',
  relaciones: 'Relaciones',
  funciones: 'Funciones',
  grafos: 'Grafos',
  arboles: 'Árboles',
  conteo: 'Conteo',
  recurrencias: 'Recurrencias',
  booleana: 'Álgebra booleana',
}
export const LAB_KEY = Object.fromEntries(Object.entries(LAB_LABEL).map(([key, label]) => [label, key]))
export const GRADED_LABELS = Object.values(LAB_LABEL)

export const ALL_GROUPS = 'Todos los grupos'
