import { motion } from 'motion/react'
import { Icon, type IconName } from './Icon'

export type Tab = 'drop' | 'pool' | 'wins' | 'you' | 'how'

const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'drop', label: 'Drop', icon: 'target' },
  { id: 'pool', label: 'Pool', icon: 'pool' },
  { id: 'wins', label: 'Wins', icon: 'trophy' },
  { id: 'you', label: 'You', icon: 'user' },
]

export function BottomNav({
  active, onTab, onSubmit,
}: { active: Tab; onTab: (t: Tab) => void; onSubmit: () => void }) {
  const left = TABS.slice(0, 2)
  const right = TABS.slice(2)
  return (
    <nav className="navbar" aria-label="primary">
      <div className="navbar__inner">
        {left.map((t) => <NavItem key={t.id} t={t} active={active === t.id} onClick={() => onTab(t.id)} />)}

        <button className="navfab" onClick={onSubmit} aria-label="Drop a bounty">
          <span className="navfab__ring" />
          <Icon name="plus" size={26} strokeWidth={2.6} />
        </button>

        {right.map((t) => <NavItem key={t.id} t={t} active={active === t.id} onClick={() => onTab(t.id)} />)}
      </div>
    </nav>
  )
}

function NavItem({ t, active, onClick }: { t: { id: Tab; label: string; icon: IconName }; active: boolean; onClick: () => void }) {
  return (
    <button className={`navitem ${active ? 'is-active' : ''}`} onClick={onClick} aria-current={active ? 'page' : undefined}>
      {active && <motion.span layoutId="navglow" className="navitem__glow" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
      <span className="navitem__icon">
        <Icon name={t.icon} size={21} fill={active} strokeWidth={2} />
        {t.id === 'drop' && <span className="navitem__live" />}
      </span>
      <span className="navitem__label">{t.label}</span>
    </button>
  )
}
