import { useCallback, useEffect, useState } from 'react'
import { api, ApiError } from '../lib/api'
import { useProfile } from './profile'
import { BOUNTIES } from '../data/bounties'

export interface PoolItem {
  id: string
  text: string
  category: string
  prize: number
  votes: number // backer count this round
  weight: number // total $BMAXX behind it this round
  votedByMe: boolean
  createdAt: string
  author?: { username: string; avatarSeed: string }
}

const DEMO = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('demo')

function demoPool(): PoolItem[] {
  const now = Date.now()
  return BOUNTIES.map((b) => ({
    id: b.id,
    text: b.text,
    category: b.category,
    prize: 250,
    votes: b.votes,
    weight: b.votes * 24_000,
    votedByMe: false,
    createdAt: new Date(now - b.postedMin * 60_000).toISOString(),
    author: { username: b.author, avatarSeed: b.author },
  }))
}

export type VoteResult = 'ok' | 'connect' | 'nobalance' | 'error'

export function usePool() {
  const { status, applyEntitlements } = useProfile()
  const [items, setItems] = useState<PoolItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const reload = useCallback((silent = false) => {
    if (DEMO) { setItems(demoPool()); setLoading(false); return }
    if (!silent) setLoading(true)
    api<{ pool: PoolItem[] }>('/pool')
      .then((r) => { setItems(r.pool); setError(false) })
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { reload() }, [reload, status])

  useEffect(() => {
    if (DEMO) return
    const id = setInterval(() => reload(true), 30_000)
    return () => clearInterval(id)
  }, [reload])

  // one vote per round, switchable: voting an idea moves your vote off the previous one
  const vote = useCallback(async (id: string): Promise<VoteResult> => {
    if (DEMO) {
      setItems((prev) => {
        const wasMine = prev.find((p) => p.id === id)?.votedByMe
        return prev.map((p) => ({
          ...p,
          votedByMe: wasMine ? false : p.id === id,
          votes: p.id === id ? p.votes + (wasMine ? -1 : 1) : p.votedByMe ? Math.max(0, p.votes - 1) : p.votes,
        }))
      })
      return 'ok'
    }
    if (status !== 'connected') return 'connect'
    try {
      const r = await api<{ votedSubmissionId: string | null; entitlements: any }>(`/submissions/${id}/vote`, { method: 'POST' })
      // optimistic single-selection, then reload for exact counts/weights
      setItems((prev) => prev.map((p) => ({ ...p, votedByMe: p.id === r.votedSubmissionId })))
      applyEntitlements(r.entitlements)
      reload(true)
      return 'ok'
    } catch (e) {
      if (e instanceof ApiError && e.status === 403) return 'nobalance'
      return 'error'
    }
  }, [status, applyEntitlements, reload])

  return { items, loading, error, vote, reload }
}
