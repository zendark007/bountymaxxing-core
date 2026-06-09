import { prisma } from '../db.js'

// admin-editable runtime config + their defaults
const DEFAULTS: Record<string, string> = {
  contractAddress: '',
  siteLive: 'false',
  roundsLive: 'false', // the launch switch for the round engine
  twitterUrl: '',
  telegramUrl: '',
}

export async function isRoundsLive(): Promise<boolean> {
  return (await getSettings()).roundsLive === 'true'
}

export const SETTING_KEYS = Object.keys(DEFAULTS)

let cache: Record<string, string> | null = null
let cacheAt = 0
const TTL = 4000

export async function getSettings(): Promise<Record<string, string>> {
  if (cache && Date.now() - cacheAt < TTL) return cache
  const rows = await prisma.setting.findMany()
  const map = { ...DEFAULTS }
  for (const r of rows) map[r.key] = r.value
  cache = map
  cacheAt = Date.now()
  return map
}

export async function setSetting(key: string, value: string) {
  await prisma.setting.upsert({ where: { key }, update: { value }, create: { key, value } })
  cache = null
}

// the shape the public site reads from GET /config
export function publicConfig(s: Record<string, string>) {
  return {
    contractAddress: s.contractAddress || null,
    siteLive: s.siteLive === 'true',
    links: { twitter: s.twitterUrl || null, telegram: s.telegramUrl || null },
  }
}
