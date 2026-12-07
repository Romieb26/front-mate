const quote = (value) => {
  const text = value == null ? '' : String(value)
  return /[",\n\r;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

/** Texto CSV (con BOM para que Excel respete los acentos). */
export const toCsv = (headers, rows) =>
  '\ufeff' + [headers, ...rows].map((row) => row.map(quote).join(',')).join('\r\n')

/** Descarga un CSV generado en el navegador con los datos que el usuario está viendo. */
export function downloadCsv(filename, headers, rows) {
  const url = URL.createObjectURL(new Blob([toCsv(headers, rows)], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
