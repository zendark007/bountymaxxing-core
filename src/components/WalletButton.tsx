import { useProfile } from '../state/profile'
import { avatar } from '../lib/avatar'
import { Icon } from './Icon'

export function WalletButton({ onOpenProfile }: { onOpenProfile: () => void }) {
  const { status, profile, connect } = useProfile()

  if (status === 'connected' && profile) {
    return (
      <button className="walletbtn walletbtn--me" onClick={onOpenProfile} aria-label="Your profile">
        <img src={avatar(profile.avatarSeed)} alt="" width={24} height={24} />
        <span className="walletbtn__name">@{profile.username}</span>
      </button>
    )
  }

  if (status === 'connecting') {
    return <button className="walletbtn walletbtn--loading" disabled><span className="spinner" /> linking…</button>
  }

  return (
    <button className="walletbtn" onClick={connect}>
      <Icon name="wallet" size={14} strokeWidth={2.2} /> connect
    </button>
  )
}
