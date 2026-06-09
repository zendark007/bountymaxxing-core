import { usd, compact } from '../lib/format'
import { useGet } from '../lib/useGet'
import { avatar } from '../lib/avatar'
import { CATEGORY_COLOR, type Category } from '../data/bounties'
import { Icon } from '../components/Icon'
import { SectionLabel } from './DropScreen'

interface Stats { bountiesFunded: number; paidOut: number }
interface Winner {
  id: string
  prize: number | null
  winner: string | null
  proofUrl: string | null
  bounty: { text: string; category: string; author?: { username: string; avatarSeed: string } } | null
}
interface Leader { username: string; avatarSeed: string; ideas: number; votes: number; wins: number }

const catColor = (c?: string) => CATEGORY_COLOR[(c ?? '') as Category] ?? 'var(--amber)'

export function WinsScreen() {
  const { data: stats } = useGet<Stats>('/stats')
  const { data: winnersData } = useGet<{ winners: Winner[] }>('/winners')
  const { data: lbData } = useGet<{ leaderboard: Leader[] }>('/leaderboard')
  const winners = winnersData?.winners ?? []
  const leaders = lbData?.leaderboard ?? []

  return (
    <div className="screen">
      <div className="winsbanner">
        <div className="winsbanner__item">
          <span className="winsbanner__v">{stats ? usd(stats.paidOut) : '—'}</span>
          <span className="winsbanner__k">paid to legends</span>
        </div>
        <div className="winsbanner__div" />
        <div className="winsbanner__item">
          <span className="winsbanner__v">{stats?.bountiesFunded ?? 0}</span>
          <span className="winsbanner__k">bounties funded</span>
        </div>
      </div>

      <SectionLabel icon="trophy" text="top droppers" />
      {leaders.length === 0 ? (
        <div className="minibounty minibounty--empty">no droppers yet — be the first to land an idea.</div>
      ) : (
        <div className="leaderboard">
          {leaders.map((u, i) => (
            <div className="lbrow rise" key={u.username} style={{ animationDelay: `${Math.min(i * 0.03, 0.24)}s` }}>
              <span className={`lbrow__rank ${i < 3 ? `lbrow__rank--${i + 1}` : ''}`}>{i + 1}</span>
              <img className="who__avatar" src={avatar(u.avatarSeed)} alt="" width={26} height={26} />
              <span className="lbrow__name">@{u.username}</span>
              <span className="lbrow__stats">{u.wins} funded · {compact(u.votes)} votes</span>
            </div>
          ))}
        </div>
      )}

      <SectionLabel icon="flame" text="claimed bounties" />
      {winners.length === 0 ? (
        <div className="poolempty">
          <span className="emptybag__icon"><Icon name="trophy" size={28} /></span>
          <p className="poolempty__t">no legends yet</p>
          <p className="poolempty__s">when the first funded bounty gets claimed, the proof lands here.</p>
        </div>
      ) : (
        <div className="winslist">
          {winners.map((w, i) => (
            <article className="wincard rise" key={w.id} style={{ animationDelay: `${Math.min(i * 0.05, 0.3)}s` }}>
              <div className="wincard__body">
                <span className="wincard__cat" style={{ color: catColor(w.bounty?.category) }}>
                  <span className="bcard__dot" style={{ background: catColor(w.bounty?.category) }} /> CLAIMED · {usd(w.prize ?? 0)}
                </span>
                <p className="wincard__title">“{w.bounty?.text ?? 'bounty'}”</p>
                <div className="who who--xs">
                  <img className="who__avatar" src={avatar(w.winner ?? 'anon')} alt="" width={20} height={20} />
                  <span className="who__name">won by @{w.winner ?? 'anon'}</span>
                  {w.proofUrl && <a className="wincard__proof" href={w.proofUrl} target="_blank" rel="noreferrer">· proof ↗</a>}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
