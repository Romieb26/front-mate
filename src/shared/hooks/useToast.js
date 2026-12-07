import { useCallback, useEffect, useRef, useState } from 'react'

/** Mensaje temporal. `notify` es estable, así que se puede usar en dependencias de efectos. */
export function useToast(duration = 2400) {
  const [toast, setToast] = useState('')
  const timer = useRef(null)

  const notify = useCallback(
    (message) => {
      clearTimeout(timer.current)
      setToast(message)
      timer.current = setTimeout(() => setToast(''), duration)
    },
    [duration],
  )

  useEffect(() => () => clearTimeout(timer.current), [])

  return { toast, notify }
}
