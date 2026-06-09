import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ProfileProvider, useProfile } from './state/profile'
import { RoundProvider } from './state/round'
import { AppHeader } from './components/AppHeader'
import { BottomNav, type Tab } from './components/BottomNav'
import { Sidebar } from './components/Sidebar'
import { SubmitSheet } from './components/SubmitSheet'
import { ProfileSetup } from './components/ProfileSetup'
import { WalletModal } from './components/WalletModal'
import { DropScreen } from './screens/DropScreen'
import { PoolScreen } from './screens/PoolScreen'
import { WinsScreen } from './screens/WinsScreen'
import { YouScreen } from './screens/YouScreen'
import { HowScreen } from './screens/HowScreen'

const TABS: Tab[] = ['drop', 'pool', 'wins', 'you', 'how']
const initialTab = (): Tab => {
  const h = window.location.hash.replace('#', '') as Tab
  return TABS.includes(h) ? h : 'drop'
}

function Shell() {
  const { status, connect } = useProfile()
  const [tab, setTabState] = useState<Tab>(initialTab)
  const [submit, setSubmit] = useState(() => new URLSearchParams(window.location.search).has('sheet'))

  const setTab = (t: Tab) => {
    setTabState(t)
    window.location.hash = t
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="app">
      <Sidebar active={tab} onTab={setTab} onSubmit={() => setSubmit(true)} onOpenProfile={() => setTab('you')} />

      <div className="app__phone">
        <AppHeader tab={tab} onOpenProfile={() => setTab('you')} onHelp={() => setTab('how')} />

        <main className="app__main">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              {tab === 'drop' && <DropScreen onGoPool={() => setTab('pool')} />}
              {tab === 'pool' && <PoolScreen onConnect={connect} />}
              {tab === 'wins' && <WinsScreen />}
              {tab === 'you' && <YouScreen onSubmit={() => setSubmit(true)} onConnect={connect} onHelp={() => setTab('how')} />}
              {tab === 'how' && <HowScreen />}
            </motion.div>
          </AnimatePresence>
        </main>

        <BottomNav active={tab} onTab={setTab} onSubmit={() => setSubmit(true)} />
      </div>

      <SubmitSheet open={submit} onClose={() => setSubmit(false)} onConnect={connect} />
      <WalletModal />
      {status === 'needs-profile' && <ProfileSetup />}
    </div>
  )
}

export default function App() {
  return (
    <ProfileProvider>
      <RoundProvider>
        <Shell />
      </RoundProvider>
    </ProfileProvider>
  )
}
