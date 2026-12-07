/**
 * Valor inicial de un campo de datos del laboratorio.
 * En una práctica calificada (`session.blankStart`) el laboratorio arranca vacío: el estudiante
 * no debe poder enviar datos que no escribió. En exploración libre arranca con un ejemplo.
 */
export const startValue = (session, example) => (session?.blankStart ? '' : example)
