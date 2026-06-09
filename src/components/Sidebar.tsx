import { Icon, type IconName } from './Icon'
import { WalletButton } from './WalletButton'
import { CaPill } from './CaPill'
import { pad, compact } from '../lib/format'
import { useRoundClock } from '../state/round'
import type { Tab } from './BottomNav'

const ITEMS: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'drop', label: 'The Drop', icon: 'target' },
  { id: 'pool', label: 'The Pool', icon: 'pool' },
  { id: 'wins', label: 'Hall of Fame', icon: 'trophy' },
  { id: 'you', label: 'Your Bag', icon: 'user' },
  { id: 'how', label: 'How it works', icon: 'spark' },
]

export function Sidebar({
  active, onTab, onSubmit, onOpenProfile,
}: { active: Tab; onTab: (t: Tab) => void; onSubmit: () => void; onOpenProfile: () => void }) {
  const { m, s, number, activeUsers, live } = useRoundClock()
  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <img className="sidebar__logo" src="/logo.png" alt="BOUNTYMAXXING" />
      </div>

      <div className="sidebar__clock">
        <span className="sidebar__clocklabel">{live ? `ROUND #${number} ENDS IN` : `ROUND #${number} STARTS SOON`}</span>
        <span className="sidebar__clockval">{live ? `${pad(m)}:${pad(s)}` : '--:--'}</span>
        {activeUsers > 0 && <span className="sidebar__online"><span className="onlinedot" /> {compact(activeUsers)} online now</span>}
      </div>

      <nav className="sidebar__nav">
        {ITEMS.map((t) => (
          <button key={t.id} className={`sidenav ${active === t.id ? 'is-active' : ''}`} onClick={() => onTab(t.id)} aria-current={active === t.id ? 'page' : undefined}>
            <Icon name={t.icon} size={20} fill={active === t.id} />
            <span>{t.label}</span>
            {t.id === 'drop' && <span className="sidenav__live" />}
          </button>
        ))}
      </nav>

      <button className="btn btn--block sidebar__drop" onClick={onSubmit}>
        <Icon name="plus" size={17} strokeWidth={2.4} /> Drop a bounty
      </button>

      <div className="sidebar__wallet">
        <CaPill variant="full" />
        <WalletButton onOpenProfile={onOpenProfile} />
      </div>
    </aside>
  )
}
