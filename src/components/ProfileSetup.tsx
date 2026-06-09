import { useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { useProfile } from '../state/profile'
import { ApiError } from '../lib/api'
import { avatar } from '../lib/avatar'
import { compact } from '../lib/format'
import { TAKEN_NAMES, POST_MIN } from '../data/config'
import { Icon } from './Icon'

const SEED_POOL = ['gigamaxx', 'degenking', 'chadwojak', 'pepefren', 'moonboi', 'apelord', 'sigmaedge', 'basedone', 'turbomaxx', 'gmgnser', 'lurkerxd', 'frenzone']

function checkName(name: string): string | null {
  const n = name.trim()
  if (n.length < 3) return 'min 3 characters ser'
  if (n.length > 15) return 'max 15, this aint an essay'
  if (!/^[a-z0-9_]+$/i.test(n)) return 'letters, numbers, _ only'
  if (TAKEN_NAMES.has(n.toLowerCase())) return 'taken. someone beat you to it'
  return null
}

export function ProfileSetup() {
  const { createProfile, cancelConnect, balance, canPost } = useProfile()
  const [name, setName] = useState('')
  const [seed, setSeed] = useState(SEED_POOL[0])
  const [touched, setTouched] = useState(false)
  const [busy, setBusy] = useState(false)
  const [serverErr, setServerErr] = useState<string | null>(null)

  const localErr = useMemo(() => checkName(name), [name])
  const err = serverErr || localErr
  const ok = !localErr && name.trim().length > 0

  async function submit() {
    if (!ok || busy) return
    setBusy(true)
    setServerErr(null)
    try {
      await createProfile(name.trim().toLowerCase(), seed)
    } catch (e) {
      setServerErr(e instanceof ApiError && e.status === 409 ? 'taken. someone beat you to it' : 'could not save — try again')
      setBusy(false)
    }
  }

  return (
    <div className="modal">
      <div className="modal__scrim" onClick={cancelConnect} />
      <motion.div
        className="setup"
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 28 }}
      >
        <div className="setup__head">
          <span className="pill pill--ok"><span className="dot-sm" /> wallet connected</span>
          <button className="sheet__close" onClick={cancelConnect} aria-label="Cancel"><Icon name="x" size={18} /></button>
        </div>

        <h2 className="setup__title">gm. who are you?</h2>
        <p className="setup__sub">pick a handle and a face. this is your identity in the bounty wars.</p>

        <div className="setup__avatars">
          <img className="setup__bigav" src={avatar(seed)} alt="" width={64} height={64} />
          <div className="setup__avgrid">
            {SEED_POOL.map((s) => (
              <button key={s} className={`setup__av ${seed === s ? 'is-on' : ''}`} onClick={() => setSeed(s)} aria-label="avatar option">
                <img src={avatar(s)} alt="" width={36} height={36} />
              </button>
            ))}
          </div>
        </div>

        <label className="setup__label">USERNAME</label>
        <div className={`namefield ${touched && err ? 'namefield--err' : ''} ${ok && !serverErr ? 'namefield--ok' : ''}`}>
          <span className="namefield__at">@</span>
          <input
            value={name}
            onChange={(e) => { setName(e.target.value); setTouched(true); setServerErr(null) }}
            placeholder="your_degen_name"
            maxLength={16}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
          />
          {ok && !serverErr && <Icon name="check" size={16} className="namefield__ok" />}
        </div>
        <span className={`namefield__msg ${touched && err ? 'is-err' : 'is-ok'}`}>
          {touched && err ? err : ok ? 'available — touch grass later, claim this now' : 'gotta be unique'}
        </span>

        <div className="setup__perks">
          <span className="setup__perkrow"><Icon name="wallet" size={14} /> holding <b>{compact(balance)} $BMAXX</b></span>
          <span className="setup__perkrow"><Icon name="up" size={14} fill /> 1 vote per round, weighted by your bag</span>
          <span className="setup__perkrow">
            <Icon name={canPost ? 'check' : 'x'} size={14} /> {canPost ? 'can post ideas' : `need ${compact(POST_MIN)} to post`}
          </span>
        </div>

        <button className="btn btn--block" disabled={!ok || busy} onClick={submit}>
          {busy ? <><span className="spinner" /> claiming…</> : <>claim @{name.trim() || 'handle'} →</>}
        </button>
      </motion.div>
    </div>
  )
}
