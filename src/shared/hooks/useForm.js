import { useState } from 'react'

/** Estado de formulario controlado + envío con control de "ocupado". */
export function useForm(initial) {
  const [values, setValues] = useState(initial)
  const [busy, setBusy] = useState(false)

  const field = (name) => ({
    value: values[name] ?? '',
    onChange: (e) => setValues((v) => ({ ...v, [name]: e.target.value })),
  })

  /** onSubmit debe devolver true/false; si es true se ejecuta onSuccess. */
  const submit = async (onSubmit, onSuccess) => {
    setBusy(true)
    const ok = await onSubmit(values)
    setBusy(false)
    if (ok) onSuccess?.()
  }

  return { values, field, busy, submit }
}
