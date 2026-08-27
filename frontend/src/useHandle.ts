import { useState } from 'react'

export function useHandle() {
  const [handle, setHandleState] = useState(() => {
    try {
      return localStorage.getItem('cf_handle') ?? ''
    } catch {
      return ''
    }
  })

  const setHandle = (h: string) => {
    setHandleState(h)
    try {
      localStorage.setItem('cf_handle', h)
    } catch {
      // ignore storage errors
    }
  }

  return { handle, setHandle }
}
