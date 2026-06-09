// Throwaway end-to-end test of the auth + gating + submit/vote flow.
// Run against a SQLite dev DB. Deleted after verification.
import { Keypair } from '@solana/web3.js'
import nacl from 'tweetnacl'
import bs58 from 'bs58'

const BASE = 'http://localhost:8787'
let cookie = ''

async function call(path: string, method = 'GET', body?: any) {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'content-type': 'application/json', ...(cookie ? { cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  })
  const setC = (res.headers as any).getSetCookie?.() ?? []
  for (const c of setC) if (c.startsWith('bmaxx_session=')) cookie = c.split(';')[0]
  const json = await res.json().catch(() => ({}))
  return { status: res.status, json }
}

function ok(label: string, cond: boolean, extra = '') {
  console.log(`${cond ? '✅' : '❌'} ${label}${extra ? ' — ' + extra : ''}`)
  if (!cond) process.exitCode = 1
}

const kp = Keypair.generate()
const wallet = bs58.encode(kp.publicKey.toBytes())

const r1 = await call('/auth/nonce', 'POST', { wallet })
ok('nonce issued', r1.status === 200 && !!r1.json.message)

const sig = bs58.encode(nacl.sign.detached(new TextEncoder().encode(r1.json.message), kp.secretKey))
const r2 = await call('/auth/verify', 'POST', { wallet, nonce: r1.json.nonce, signature: sig })
ok('signature verified + session set', r2.status === 200 && r2.json.authenticated === true && r2.json.profile === null, `cookie ${cookie ? 'set' : 'MISSING'}`)

const rBad = await call('/auth/verify', 'POST', { wallet, nonce: r1.json.nonce, signature: sig })
ok('replayed nonce rejected', rBad.status === 401)

const r3 = await call('/me')
ok('/me authenticated, no profile yet', r3.json.authenticated === true && r3.json.profile === null)

const name = 'tester_' + Math.floor(Date.now() / 1000) % 100000
const ru = await call(`/username-available?u=${name}`)
ok('username available', ru.json.available === true)

const r4 = await call('/me/profile', 'POST', { username: name, avatarSeed: 'gigamaxx' })
ok('profile created', r4.status === 200 && r4.json.profile?.username === name)
ok('vote weight = 128.4k (= balance)', r4.json.voteWeight === 128400, `got ${r4.json.voteWeight}`)
ok('canPost true (>=100k)', r4.json.canPost === true)
ok('ideasLeft 2', r4.json.ideasLeft === 2, `got ${r4.json.ideasLeft}`)

const sub1 = await call('/submissions', 'POST', { text: 'Backflip into a lake holding the $BMAXX flag', category: 'STUNT', prize: 250 })
ok('submission 1 ok', sub1.status === 200, `status ${sub1.status}`)
ok('ideasLeft now 1', sub1.json.entitlements?.ideasLeft === 1, `got ${sub1.json.entitlements?.ideasLeft}`)

const sub2 = await call('/submissions', 'POST', { text: 'Run a 5k in a dinosaur costume on livestream', category: 'ENDURANCE', prize: 100 })
ok('submission 2 ok', sub2.status === 200)

const sub3 = await call('/submissions', 'POST', { text: 'This one should hit the hourly cap and fail', category: 'CHAOS', prize: 50 })
ok('submission 3 blocked by hourly cap (429)', sub3.status === 429, `got ${sub3.status}`)

const badPrize = await call('/submissions', 'POST', { text: 'prize too high should fail', category: 'STUNT', prize: 9999 })
ok('prize > $500 rejected (400)', badPrize.status === 400, `got ${badPrize.status}`)

const subId = sub1.json.submission.id
const sub2Id = sub2.json.submission.id

const v1 = await call(`/submissions/${subId}/vote`, 'POST')
ok('vote cast', v1.status === 200 && v1.json.votedSubmissionId === subId && v1.json.votes === 1, `voted ${v1.json.votedSubmissionId}`)
ok('vote weight = balance (128.4k)', v1.json.weight === 128400, `got ${v1.json.weight}`)
ok('hasVoted true', v1.json.entitlements?.hasVoted === true)

const poolVoted = await call('/pool')
const mine = poolVoted.json.pool.find((p: any) => p.id === subId)
ok('/pool votedByMe=true + weighted', mine?.votedByMe === true && mine?.weight === 128400, `voted ${mine?.votedByMe} w ${mine?.weight}`)

// one vote per round → switching moves it off the old idea
const vSwitch = await call(`/submissions/${sub2Id}/vote`, 'POST')
ok('vote switched to sub2', vSwitch.json.votedSubmissionId === sub2Id)
const poolSwitched = await call('/pool')
ok('old idea no longer votedByMe', poolSwitched.json.pool.find((p: any) => p.id === subId)?.votedByMe === false)
ok('new idea votedByMe', poolSwitched.json.pool.find((p: any) => p.id === sub2Id)?.votedByMe === true)

const v2 = await call(`/submissions/${sub2Id}/vote`, 'POST')
ok('vote toggled off', v2.status === 200 && v2.json.votedSubmissionId === null)
ok('/pool returns ideas', Array.isArray(poolSwitched.json.pool) && poolSwitched.json.pool.length >= 2, `count ${poolSwitched.json.pool?.length}`)

console.log('\ndone.')
