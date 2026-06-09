import { usd, compact } from '../lib/format'
import { POST_MIN, MAX_IDEAS_PER_ROUND } from '../data/config'
import { avatar } from '../lib/avatar'
import { Icon } from '../components/Icon'
import { SectionLabel } from './DropScreen'
import { useProfile } from '../state/profile'
import { useGet } from '../lib/useGet'

interface Stats { holders: number; treasury: number | null; volume24h: number | null }
interface MySub { id: string; text: string; prize: number; votes: number }

export function YouScreen({ onSubmit, onConnect, onHelp }: { onSubmit: () => void; onConnect: () => void; onHelp: () => void }) {
  const { status, profile, balance, hasVoted, canPost, ideasLeft, disconnect } = useProfile()
  const connected = status === 'connected'
  const { data: stats } = useGet<Stats>('/stats')
  const { data: mine } = useGet<{ submissions: MySub[] }>(connected ? '/me/submissions' : null, [connected])
  const mySubs = mine?.submissions ?? []

  if (!connected || !profile) {
    return (
      <div className="screen">
        <div className="emptybag">
          <span className="emptybag__icon"><Icon name="wallet" size={32} /></span>
          <h3 className="emptybag__title">no bag connected</h3>
          <p className="emptybag__body">connect your wallet to get a handle, a face, vote weight, and the right to drop unhinged ideas.</p>
          <button className="btn btn--block" onClick={onConnect}><Icon name="wallet" size={16} /> connect wallet</button>
          <button className="btn btn--ghost btn--block" onClick={onHelp} style={{ marginTop: 10 }}>how it works</button>
        </div>
      </div>
    )
  }

  return (
    <div className="screen">
      <div className="bagcard rise">
        <div className="bagcard__top">
          <img className="bagcard__avatar" src={avatar(profile.avatarSeed)} alt="" width={44} height={44} />
          <div className="bagcard__id">
            <span className="bagcard__handle">@{profile.username}</span>
            <span className="bagcard__rank">holder · 1 vote / round</span>
          </div>
          <span className="chip chip--ok"><span className="dot-sm" /> connected</span>
        </div>
        <div className="bagcard__balrow">
          <span className="bagcard__balk">YOUR $BMAXX</span>
          <span className="bagcard__balv">{compact(balance)}</span>
        </div>
        <div className="bagcard__metrics">
          <Metric k="Vote weight" v={compact(balance)} />
          <Metric k="Ideas left" v={`${ideasLeft}/${MAX_IDEAS_PER_ROUND}`} />
          <Metric k="Voted" v={hasVoted ? 'yes' : '—'} />
        </div>
      </div>

      <button className="btn btn--block" onClick={onSubmit}>
        <Icon name="plus" size={17} strokeWidth={2.4} /> drop a new bounty
      </button>

      <div className="perks">
        <PerkRow ok icon="up" label="1 weighted vote / round" val={`weight ${compact(balance)}`} />
        <PerkRow ok={canPost} icon="plus" label={`hold ${compact(POST_MIN)} to post`} val={canPost ? 'unlocked' : 'locked'} />
        <PerkRow ok icon="gift" label="chosen idea earns 10%" val="up to $50" last />
      </div>

      <SectionLabel icon="bolt" text="your ideas in the pool" />
      {mySubs.length === 0 ? (
        <div className="minibounty minibounty--empty">you haven't dropped any ideas yet. hit the button above.</div>
      ) : (
        <div className="poollist poollist--compact">
          {mySubs.map((b) => (
            <div className="minibounty" key={b.id}>
              <p className="minibounty__text">{b.text}</p>
              <div className="minibounty__foot">
                <span className="back back--static"><Icon name="up" size={13} fill /> {compact(b.votes)}</span>
                <span className="minibounty__staked">${b.prize} prize</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <SectionLabel icon="flame" text="protocol stats" />
      <div className="statgrid">
        <Stat k="Treasury" v={stats?.treasury != null ? usd(stats.treasury) : '—'} amber />
        <Stat k="Holders" v={stats ? compact(stats.holders) : '—'} />
        <Stat k="24h volume" v={stats?.volume24h != null ? usd(stats.volume24h) : '—'} />
        <Stat k="Rounds/day" v="~36" />
      </div>

      <button className="btn btn--ghost btn--block discon" onClick={disconnect}>
        <Icon name="x" size={15} /> disconnect
      </button>
    </div>
  )
}

function Metric({ k, v }: { k: string; v: string }) {
  return <div className="bagmetric"><span className="bagmetric__v">{v}</span><span className="bagmetric__k">{k}</span></div>
}
function Stat({ k, v, amber }: { k: string; v: string; amber?: boolean }) {
  return <div className="statbox"><span className={`statbox__v ${amber ? 'statbox__v--amber' : ''}`}>{v}</span><span className="statbox__k">{k}</span></div>
}
function PerkRow({ ok, icon, label, val, last }: { ok: boolean; icon: 'up' | 'plus' | 'gift'; label: string; val: string; last?: boolean }) {
  return (
    <div className={`perk ${last ? 'perk--last' : ''}`}>
      <span className={`perk__check ${ok ? 'is-ok' : 'is-no'}`}><Icon name={ok ? 'check' : 'x'} size={13} strokeWidth={2.6} /></span>
      <span className="perk__label"><Icon name={icon} size={14} /> {label}</span>
      <span className={`perk__val ${ok ? '' : 'is-no'}`}>{val}</span>
    </div>
  )
}
