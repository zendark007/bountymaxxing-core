import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { WalletProvider } from '@solana/wallet-adapter-react'
import App from './App.tsx'
import './styles/index.css'
import './styles/components.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* empty wallets array => auto-detects installed Wallet-Standard wallets (Phantom, Solflare, Backpack, …) */}
    <WalletProvider wallets={[]} autoConnect={false}>
      <App />
    </WalletProvider>
  </StrictMode>,
)
