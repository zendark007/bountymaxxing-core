import { useEffect, useState, type CSSProperties } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Icon } from './Icon'
import { useProfile } from '../state/profile'
import { api, ApiError } from '../lib/api'
import { usd, compact } from '../lib/format'
import { MAX_PRIZE, MIN_PRIZE, SUBMITTER_CUT, POST_MIN } from '../data/config'
import type { Category } from '../data/bounties'

const MAX = 140
const CATS: Category[] = ['STUNT', 'IRL', 'CREATIVE', 'ENDURANCE', 'SOCIAL', 'CHAOS']
const PRIZE_STEPS = [50, 100, 250, 500]
const DEMO = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('demo')

export function SubmitSheet({ open, onClose, onConnect }: { open: boolean; onClose: () => void; onConnect: () => void }) {
  const { status, canPost, ideasLeft, applyEntitlements } = useProfile()
  const [text, setText] = useState('')
  const [cat, setCat] = useState<Category>('STUNT')
  const [prize, setPrize] = useState(100)
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)
  const [postErr, setPostErr] = useState<string | null>(null)

  // lock background scroll while the sheet is open (fixes mobile scroll/tap issues)
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [open])

  useEffect(() => { if (open) { setDone(false); setPostErr(null); setBusy(false) } }, [open])

  const over = text.length > MAX
  const valid = text.trim().length > 0 && !over && prize >= MIN_PRIZE && prize <= MAX_PRIZE
  const reward = Math.round(prize * SUBMITTER_CUT)

  const connected = status === 'connected'
  const blocked = !connected ? 'connect' : !canPost ? 'bag' : ideasLeft <= 0 ? 'rate' : null

  async function submit() {
    if (!valid || blocked || busy) return
    if (DEMO) { setDone(true); setText(''); window.setTimeout(onClose, 1100); return }
    setBusy(true); setPostErr(null)
    try {
      const r = await api<{ entitlements: any }>('/submissions', {
        method: 'POST',
        body: JSON.stringify({ text: text.trim(), category: cat, prize }),
      })
      applyEntitlements(r.entitlements)
      setDone(true); setText('')
      window.setTimeout(onClose, 1100)
    } catch (e) {
      setPostErr(
        e instanceof ApiError && e.status === 429 ? 'hourly cap hit — chill till the next drop'
          : e instanceof ApiError && e.status === 403 ? 'need 100k $BMAXX to post'
            : 'could not submit — try again',
      )
      setBusy(false)
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="sheet__scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            className="sheet"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 340, damping: 36 }}
          >
            <div className="sheet__grip" />
            <div className="sheet__head">
              <h2 className="sheet__title">drop a bounty</h2>
              <button className="sheet__close" onClick={onClose} aria-label="Close"><Icon name="x" size={18} /></button>
            </div>

            <div className="sheet__scroll">
              {done ? (
                <div className="sheet__done">
                  <span className="sheet__doneicon"><Icon name="check" size={34} strokeWidth={2.6} /></span>
                  <h3>sent to the council</h3>
                  <p>your idea is in the pool. go shill it for votes ser.</p>
                </div>
              ) : blocked === 'connect' ? (
                <Gate
                  icon="wallet"
                  title="connect to drop"
                  body="link your wallet so the chain knows you're not a bot (you are, but still)."
                  cta="connect wallet"
                  onCta={() => { onClose(); onConnect() }}
                />
              ) : blocked === 'bag' ? (
                <Gate
                  icon="bolt"
                  title="need a bigger bag"
                  body={`posting ideas needs ${compact(POST_MIN)} $BMAXX held. voting is open to everyone with a bag — posting is for the believers.`}
                  cta="how it works"
                  onCta={onClose}
                />
              ) : blocked === 'rate' ? (
                <Gate
                  icon="clock"
                  title="you're capped for this round"
                  body="2 ideas per degen per round. let the others cook. resets next round."
                  cta="ok ser"
                  onCta={onClose}
                />
              ) : (
                <>
                  <p className="sheet__hint">make it unhinged but filmable. keep it legal & safe — the filter eats the rest. <b>{ideasLeft} idea{ideasLeft === 1 ? '' : 's'} left this round.</b></p>

                  <div className={`field ${over ? 'field--err' : ''}`}>
                    <textarea
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      placeholder="skydive holding the $BMAXX flag and scream the ticker on the way down…"
                      rows={3}
                    />
                    <div className="field__foot"><span className={`field__count ${over ? 'field__count--err' : ''}`}>{text.length}/{MAX}</span></div>
                  </div>

                  <span className="sheet__label">CATEGORY</span>
                  <div className="catpick">
                    {CATS.map((c) => (
                      <button key={c} className={`catpick__btn ${cat === c ? 'is-on' : ''}`} onClick={() => setCat(c)}>{c}</button>
                    ))}
                  </div>

                  <div className="sheet__prizehead">
                    <span className="sheet__label" style={{ margin: 0 }}>PRIZE YOU'RE PUTTING UP</span>
                    <span className="sheet__prizeval">{usd(prize)}</span>
                  </div>
                  <input
                    className="slider"
                    type="range"
                    min={MIN_PRIZE}
                    max={MAX_PRIZE}
                    step={5}
                    value={prize}
                    onChange={(e) => setPrize(Number(e.target.value))}
                    style={{ '--pct': `${((prize - MIN_PRIZE) / (MAX_PRIZE - MIN_PRIZE)) * 100}%` } as CSSProperties}
                  />
                  <div className="prizesteps">
                    {PRIZE_STEPS.map((p) => (
                      <button key={p} className={`prizestep ${prize === p ? 'is-on' : ''}`} onClick={() => setPrize(p)}>{usd(p)}</button>
                    ))}
                  </div>

                  <div className="sheet__reward">
                    <Icon name="gift" size={16} />
                    <span>if the council picks your idea, you pocket <b>{usd(reward)}</b> (10% of the prize). max prize {usd(MAX_PRIZE)}.</span>
                  </div>

                  {postErr && <div className="wallets__err" style={{ marginTop: 14 }}><Icon name="x" size={14} /> {postErr}</div>}
                  <button className="btn btn--block sheet__cta" disabled={!valid || busy} onClick={submit}>
                    {busy ? <><span className="spinner" /> dropping…</> : <>drop it · {usd(prize)} bounty</>}
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

function Gate({ icon, title, body, cta, onCta }: { icon: 'wallet' | 'bolt' | 'clock'; title: string; body: string; cta: string; onCta: () => void }) {
  return (
    <div className="gate">
      <span className="gate__icon"><Icon name={icon} size={28} /></span>
      <h3 className="gate__title">{title}</h3>
      <p className="gate__body">{body}</p>
      <button className="btn btn--block" onClick={onCta}>{cta}</button>
    </div>
  )
}
