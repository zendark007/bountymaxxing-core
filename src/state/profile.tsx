import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useWallet } from '@solana/wallet-adapter-react'
import type { WalletName } from '@solana/wallet-adapter-base'
import bs58 from 'bs58'
import { api, ApiError } from '../lib/api'

export type WalletStatus = 'disconnected' | 'connecting' | 'needs-profile' | 'connected'

export interface Profile {
  wallet: string
  username: string
  avatarSeed: string
}

interface Entitlements {
  balance: number
  voteWeight: number
  hasVoted: boolean
  votedSubmissionId: string | null
  canPost: boolean
  ideasLeft: number
}

interface Ctx {
  status: WalletStatus
  profile: Profile | null
  authError: string | null
  walletModalOpen: boolean
  connect: () => void
  closeWalletModal: () => void
  pickWallet: (name: string) => void
  cancelConnect: () => void
  createProfile: (username: string, avatarSeed: string) => Promise<void>
  disconnect: () => void
  // derived perks (from backend entitlements)
  balance: number
  voteWeight: number
  hasVoted: boolean
  votedSubmissionId: string | null
  canPost: boolean
  ideasLeft: number
  applyEntitlements: (e: Entitlements) => void
}

const ProfileContext = createContext<Ctx | null>(null)

const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams()
const DEMO = params.has('demo')
const SETUP = params.has('setup')
const CONNECT = params.has('connect') // dev: auto-open the wallet modal
const MOCK_ENT: Entitlements = { balance: 128_400, voteWeight: 128_400, hasVoted: false, votedSubmissionId: null, canPost: true, ideasLeft: 2 }

export function ProfileProvider({ children }: { children: ReactNode }) {
  const { select, connect: walletConnect, disconnect: walletDisconnect, connected, connecting, publicKey, signMessage, wallet } = useWallet()

  const [status, setStatus] = useState<WalletStatus>(SETUP ? 'needs-profile' : DEMO ? 'connected' : 'disconnected')
  const [profile, setProfile] = useState<Profile | null>(DEMO ? { wallet: 'demo', username: 'gigamaxxer', avatarSeed: 'gigamaxx' } : null)
  const [ent, setEnt] = useState<Entitlements | null>(DEMO || SETUP ? MOCK_ENT : null)
  const [authError, setAuthError] = useState<string | null>(null)
  const [walletModalOpen, setWalletModalOpen] = useState(!DEMO && CONNECT)

  // the wallet name we're trying to sign in with (state so it re-drives the effect
  // even when the wallet was already selected from a previous session)
  const [connectIntent, setConnectIntent] = useState<string | null>(null)
  const connectingRef = useRef(false)

  function hydrate(me: any) {
    if (!me?.authenticated) { setStatus('disconnected'); setProfile(null); setEnt(null); return }
    setEnt({
      balance: me.balance ?? 0,
      voteWeight: me.voteWeight ?? me.balance ?? 0,
      hasVoted: !!me.hasVoted,
      votedSubmissionId: me.votedSubmissionId ?? null,
      canPost: !!me.canPost,
      ideasLeft: me.ideasLeft ?? 2,
    })
    if (me.profile) { setProfile(me.profile); setStatus('connected') }
    else { setProfile(null); setStatus('needs-profile') }
  }

  // restore an existing session on load (cookie-based; no wallet needed)
  useEffect(() => {
    if (DEMO || SETUP) return
    api('/me').then(hydrate).catch(() => { /* backend down / no session */ })
  }, [])

  async function doSiws(pubkey: string, sign: (m: Uint8Array) => Promise<Uint8Array>) {
    try {
      const { nonce, message } = await api<{ nonce: string; message: string }>('/auth/nonce', {
        method: 'POST', body: JSON.stringify({ wallet: pubkey }),
      })
      const signature = bs58.encode(await sign(new TextEncoder().encode(message)))
      const me = await api('/auth/verify', { method: 'POST', body: JSON.stringify({ wallet: pubkey, nonce, signature }) })
      hydrate(me)
      setWalletModalOpen(false)
      setAuthError(null)
    } catch (e) {
      setAuthError(e instanceof ApiError ? 'sign-in failed — try again' : 'could not reach the server')
      setStatus('disconnected')
    } finally {
      setConnectIntent(null)
    }
  }

  // drive the connect -> sign handshake for the intended wallet
  useEffect(() => {
    if (!connectIntent || connecting) return
    if (connected && publicKey && signMessage) {
      setConnectIntent(null)
      connectingRef.current = false
      doSiws(publicKey.toBase58(), signMessage)
    } else if (wallet?.adapter.name === connectIntent && !connectingRef.current) {
      connectingRef.current = true
      walletConnect()
        .catch(() => {
          setAuthError('wallet connection rejected')
          setStatus('disconnected')
          setConnectIntent(null)
        })
        .finally(() => { connectingRef.current = false })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connectIntent, wallet, connected, connecting, publicKey, signMessage])

  const value = useMemo<Ctx>(() => {
    const ideasLeft = ent?.ideasLeft ?? 0

    return {
      status,
      profile,
      authError,
      walletModalOpen,
      connect: () => { setAuthError(null); if (DEMO) { setStatus('needs-profile'); setEnt(MOCK_ENT) } else setWalletModalOpen(true) },
      closeWalletModal: () => {
        setWalletModalOpen(false)
        if (connectIntent) { setConnectIntent(null); connectingRef.current = false; if (status === 'connecting') setStatus('disconnected') }
      },
      pickWallet: (name: string) => {
        setAuthError(null)
        setStatus('connecting')
        if (connected && publicKey && signMessage) {
          doSiws(publicKey.toBase58(), signMessage)
        } else {
          select(name as WalletName) // no-op if already selected; the intent re-drives the effect
          setConnectIntent(name)
        }
      },
      cancelConnect: () => {
        if (!DEMO) { api('/auth/logout', { method: 'POST' }).catch(() => {}); walletDisconnect().catch(() => {}) }
        setStatus('disconnected'); setProfile(null); setEnt(null)
      },
      createProfile: async (username, avatarSeed) => {
        if (DEMO || SETUP) { setProfile({ wallet: 'demo', username, avatarSeed }); setStatus('connected'); return }
        const me = await api('/me/profile', { method: 'POST', body: JSON.stringify({ username, avatarSeed }) })
        hydrate(me)
      },
      disconnect: () => {
        if (!DEMO) { api('/auth/logout', { method: 'POST' }).catch(() => {}); walletDisconnect().catch(() => {}) }
        setStatus('disconnected'); setProfile(null); setEnt(null)
      },
      balance: ent?.balance ?? 0,
      voteWeight: ent?.voteWeight ?? ent?.balance ?? 0,
      hasVoted: ent?.hasVoted ?? false,
      votedSubmissionId: ent?.votedSubmissionId ?? null,
      canPost: ent?.canPost ?? false,
      ideasLeft,
      applyEntitlements: (e) => setEnt(e),
    }
  }, [status, profile, authError, walletModalOpen, connectIntent, ent, connected, connecting, publicKey, signMessage, wallet, select])

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>
}

export function useProfile() {
  const ctx = useContext(ProfileContext)
  if (!ctx) throw new Error('useProfile must be used within ProfileProvider')
  return ctx
}
