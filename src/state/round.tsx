import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { api } from '../lib/api'

const DEMO = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('demo')

interface RoundInfo {
  number: number
  startsAt: string
  endsAt: string
  poolCount: number
  activeUsers: number
  live: boolean
}

interface Clock {
  number: number
  m: number
  s: number
  secondsLeft: number
  progress: number
  poolCount: number
  activeUsers: number
  live: boolean
  refetch: () => void
}

const Ctx = createContext<Clock | null>(null)

function demoRound(): RoundInfo {
  const now = Date.now()
  return {
    number: 5,
    startsAt: new Date(now - 12 * 60_000).toISOString(),
    endsAt: new Date(now + 18 * 60_000).toISOString(),
    poolCount: 5,
    activeUsers: 247,
    live: true,
  }
}

export function RoundProvider({ children }: { children: ReactNode }) {
  const [info, setInfo] = useState<RoundInfo | null>(DEMO ? demoRound() : null)
  const [now, setNow] = useState(() => Date.now())
  const endedRef = useRef(false)

  const refetch = useCallback(() => {
    if (DEMO) { setInfo(demoRound()); return }
    api<RoundInfo>('/round').then(setInfo).catch(() => {})
  }, [])

  useEffect(() => { refetch() }, [refetch])
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id) }, [])

  // keep poolCount / activeUsers fresh
  useEffect(() => {
    if (DEMO) return
    const id = setInterval(refetch, 20_000)
    return () => clearInterval(id)
  }, [refetch])

  // presence heartbeat → drives the live "active users" number
  useEffect(() => {
    if (DEMO) return
    let pid = localStorage.getItem('bmaxx_pid')
    if (!pid) { pid = crypto.randomUUID(); localStorage.setItem('bmaxx_pid', pid) }
    const beat = () => { api('/presence', { method: 'POST', body: JSON.stringify({ id: pid }) }).catch(() => {}) }
    beat()
    const id = setInterval(beat, 25_000)
    return () => clearInterval(id)
  }, [])

  const endsMs = info ? Date.parse(info.endsAt) : 0
  const startMs = info ? Date.parse(info.startsAt) : 0
  const secondsLeft = info ? Math.max(0, Math.round((endsMs - now) / 1000)) : 0
  const dur = endsMs - startMs
  const progress = dur > 0 ? Math.min(1, Math.max(0, (now - startMs) / dur)) : 0

  // round just ended → pull the next one
  useEffect(() => {
    if (!info || DEMO) return
    if (secondsLeft === 0 && !endedRef.current) {
      endedRef.current = true
      const t = setTimeout(() => { refetch(); endedRef.current = false }, 2500)
      return () => clearTimeout(t)
    }
  }, [secondsLeft, info, refetch])

  const value: Clock = {
    number: info?.number ?? 0,
    m: Math.floor(secondsLeft / 60),
    s: secondsLeft % 60,
    secondsLeft,
    progress,
    poolCount: info?.poolCount ?? 0,
    activeUsers: info?.activeUsers ?? 0,
    live: info?.live ?? false,
    refetch,
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useRoundClock() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useRoundClock must be used within RoundProvider')
  return c
}
