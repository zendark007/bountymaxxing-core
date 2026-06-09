import { Connection, PublicKey } from '@solana/web3.js'
import { env, isMockChain } from '../config.js'

// Reads a wallet's $BMAXX balance. Swappable: real Solana RPC once the token
// exists, or a mock so the whole gating system is testable before launch.
export interface BalanceProvider {
  getBalance(wallet: string): Promise<number>
}

class MockBalanceProvider implements BalanceProvider {
  async getBalance(_wallet: string): Promise<number> {
    return env.MOCK_BALANCE
  }
}

class SolanaBalanceProvider implements BalanceProvider {
  private conn = new Connection(env.SOLANA_RPC_URL, 'confirmed')
  private mint = new PublicKey(env.TOKEN_MINT)

  async getBalance(wallet: string): Promise<number> {
    const owner = new PublicKey(wallet)
    const res = await this.conn.getParsedTokenAccountsByOwner(owner, { mint: this.mint })
    let total = 0
    for (const { account } of res.value) {
      total += account.data.parsed.info.tokenAmount.uiAmount ?? 0
    }
    return Math.floor(total)
  }
}

const provider: BalanceProvider = isMockChain ? new MockBalanceProvider() : new SolanaBalanceProvider()

// tiny TTL cache so gating checks don't hammer the RPC
const TTL_MS = 30_000
const cache = new Map<string, { value: number; at: number }>()

export async function getBalance(wallet: string): Promise<number> {
  const hit = cache.get(wallet)
  const now = Date.now()
  if (hit && now - hit.at < TTL_MS) return hit.value
  const value = await provider.getBalance(wallet)
  cache.set(wallet, { value, at: now })
  return value
}

export function clearBalanceCache(wallet?: string) {
  if (wallet) cache.delete(wallet)
  else cache.clear()
}
