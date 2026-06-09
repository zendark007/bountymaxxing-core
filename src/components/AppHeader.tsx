import { pad, compact } from '../lib/format'
import { useRoundClock } from '../state/round'
import { Icon } from './Icon'
import { WalletButton } from './WalletButton'
import { CaPill } from './CaPill'
import type { Tab } from './BottomNav'

const TITLES: Record<Tab, string> = {
  drop: 'The Drop',
  pool: 'The Pool',
  wins: 'Hall of Fame',
  you: 'Your Bag',
  how: 'How it works',
}

export function AppHeader({ tab, onOpenProfile, onHelp }: { tab: Tab; onOpenProfile: () => void; onHelp: () => void }) {
  const { m, s, activeUsers, live } = useRoundClock()
  return (
    <header className="appbar">
      <div className="appbar__inner">
        <div className="appbar__brand">
          <img className="appbar__logo" src="/logo.png" alt="BOUNTYMAXXING" />
        </div>

        <div className="appbar__center">
          <span className="appbar__nextlabel">{live ? 'ROUND ENDS' : 'STARTING'}</span>
          <span className="appbar__next">{live ? `${pad(m)}:${pad(s)}` : '--:--'}</span>
        </div>

        <div className="appbar__right">
          <button className="appbar__help" onClick={onHelp} aria-label="How it works"><Icon name="spark" size={17} /></button>
          <WalletButton onOpenProfile={onOpenProfile} />
        </div>
      </div>
      <div className="appbar__titlerow">
        <span className="appbar__title">{TITLES[tab]}</span>
        <div className="appbar__titleright">
          <CaPill variant="compact" />
          {activeUsers > 0 && <span className="onlinechip"><span className="onlinedot" /> {compact(activeUsers)} online</span>}
        </div>
      </div>
    </header>
  )
}
