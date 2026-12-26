import { useRef, useState } from 'react'

// One request at a time, whatever the clicks. It stays busy after one that worked, while the sheet slides away.
export function useRun(onDone) {
  const going = useRef(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const run = async (action, say) => {
    if (going.current) return
    going.current = true
    setBusy(true)
    setError(null)
    const failed = await action()
    if (!failed) { onDone(); return }
    going.current = false
    setBusy(false)
    setError(say(failed))
  }
  return { busy, error, run }
}
