import { useState } from 'react'
import { useGet } from '../lib/useGet'
import { Icon } from './Icon'

interface Config { contractAddress: string | null }

const shorten = (s: string) => (s.length > 13 ? `${s.slice(0, 4)}…${s.slice(-4)}` : s)

// Copyable contract-address pill. Hides itself until the CA is set in admin.
export function CaPill({ variant = 'compact' }: { variant?: 'compact' | 'full' }) {
  const { data } = useGet<Config>('/config')
  const ca = data?.contractAddress
  const [copied, setCopied] = useState(false)
  if (!ca) return null

  function copy() {
    navigator.clipboard?.writeText(ca!).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1300)
    }).catch(() => {})
  }

  return (
    <button className={`capill capill--${variant} ${copied ? 'is-copied' : ''}`} onClick={copy} title="copy contract address" aria-label="copy contract address">
      <span className="capill__k">CA</span>
      <span className="capill__v">{variant === 'full' ? ca : shorten(ca)}</span>
      <Icon name={copied ? 'check' : 'copy'} size={13} strokeWidth={2.2} />
    </button>
  )
}
