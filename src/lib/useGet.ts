import { useEffect, useState } from 'react'
import { api } from './api'

// Simple GET hook. Pass null to skip (e.g. when not authenticated).
export function useGet<T>(path: string | null, deps: unknown[] = []): { data: T | null; loading: boolean; error: boolean } {
  const [state, setState] = useState<{ data: T | null; loading: boolean; error: boolean }>({
    data: null, loading: !!path, error: false,
  })

  useEffect(() => {
    if (!path) { setState({ data: null, loading: false, error: false }); return }
    let alive = true
    setState((s) => ({ ...s, loading: true }))
    api<T>(path)
      .then((d) => { if (alive) setState({ data: d, loading: false, error: false }) })
      .catch(() => { if (alive) setState({ data: null, loading: false, error: true }) })
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, ...deps])

  return state
}
