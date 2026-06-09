import nacl from 'tweetnacl'
import bs58 from 'bs58'
import { randomBytes } from 'node:crypto'
import { SignJWT, jwtVerify } from 'jose'
import { env } from '../config.js'

const secret = new TextEncoder().encode(env.SESSION_SECRET)

// The exact message the wallet signs. Keep in sync with the frontend signer.
export function siwsMessage(wallet: string, nonce: string): string {
  return [
    'BOUNTYMAXXING wants you to sign in with your Solana account:',
    wallet,
    '',
    'Sign to prove you own this wallet. This is free and does not move funds.',
    '',
    `Nonce: ${nonce}`,
  ].join('\n')
}

export function newNonce(): string {
  return randomBytes(16).toString('hex')
}

export function verifySignature(message: string, signatureB58: string, wallet: string): boolean {
  try {
    const msg = new TextEncoder().encode(message)
    const sig = bs58.decode(signatureB58)
    const pub = bs58.decode(wallet)
    return nacl.sign.detached.verify(msg, sig, pub)
  } catch {
    return false
  }
}

export function isValidPubkey(wallet: string): boolean {
  try {
    return bs58.decode(wallet).length === 32
  } catch {
    return false
  }
}

export async function signSession(wallet: string): Promise<string> {
  return new SignJWT({ wallet })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('30d')
    .sign(secret)
}

export async function readSession(token: string): Promise<{ wallet: string } | null> {
  try {
    const { payload } = await jwtVerify(token, secret)
    return typeof payload.wallet === 'string' ? { wallet: payload.wallet } : null
  } catch {
    return null
  }
}

export const SESSION_COOKIE = 'bmaxx_session'
