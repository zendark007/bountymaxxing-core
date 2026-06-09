import { useMemo } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { useWallet } from '@solana/wallet-adapter-react'
import { WalletReadyState } from '@solana/wallet-adapter-base'
import { useProfile } from '../state/profile'
import { Icon } from './Icon'

const INSTALL = [
  { name: 'Phantom', url: 'https://phantom.app/' },
  { name: 'Solflare', url: 'https://solflare.com/' },
]

export function WalletModal() {
  const { wallets } = useWallet()
  const { walletModalOpen, closeWalletModal, pickWallet, status, authError } = useProfile()
  const connecting = status === 'connecting'

  const { ready, loadable } = useMemo(() => {
    const ready = wallets.filter((w) => w.readyState === WalletReadyState.Installed)
    const loadable = wallets.filter((w) => w.readyState === WalletReadyState.Loadable)
    return { ready, loadable }
  }, [wallets])

  const list = [...ready, ...loadable]

  return (
    <AnimatePresence>
      {walletModalOpen && (
        <div className="modal">
          <motion.div className="modal__scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeWalletModal} />
          <motion.div
            className="wallets"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          >
            <div className="setup__head">
              <h2 className="setup__title">connect wallet</h2>
              <button className="sheet__close" onClick={closeWalletModal} aria-label="Close"><Icon name="x" size={18} /></button>
            </div>
            <p className="setup__sub">pick your weapon. you'll sign a free message to prove the wallet is yours — no funds move.</p>

            {connecting && (
              <div className="wallets__banner"><span className="spinner" /> approve the request in your wallet…</div>
            )}
            {authError && !connecting && <div className="wallets__err"><Icon name="x" size={14} /> {authError}</div>}

            {list.length > 0 ? (
              <div className="wallets__list">
                {list.map((w) => (
                  <button key={w.adapter.name} className="wallet-opt" onClick={() => pickWallet(w.adapter.name)} disabled={connecting}>
                    {w.adapter.icon && <img className="wallet-opt__icon" src={w.adapter.icon} alt="" width={28} height={28} />}
                    <span className="wallet-opt__name">{w.adapter.name}</span>
                    {w.readyState === WalletReadyState.Installed
                      ? <span className="wallet-opt__badge">detected</span>
                      : <Icon name="chevron" size={16} className="wallet-opt__chev" />}
                  </button>
                ))}
              </div>
            ) : (
              <div className="wallets__empty">
                <span className="emptybag__icon"><Icon name="wallet" size={28} /></span>
                <p className="wallets__emptytext">no solana wallet detected. grab one, then come back:</p>
                <div className="wallets__install">
                  {INSTALL.map((w) => (
                    <a key={w.name} className="btn btn--ghost" href={w.url} target="_blank" rel="noreferrer">get {w.name}</a>
                  ))}
                </div>
              </div>
            )}

            <p className="wallets__foot">new to solana? a wallet is a free app that holds your $BMAXX. phantom is the easy pick.</p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
