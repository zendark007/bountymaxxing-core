import { useMemo, useState } from 'react'
import { CATEGORY_COLOR, type Category } from '../data/bounties'
import { avatar } from '../lib/avatar'
import { ago, compact } from '../lib/format'
import { Icon } from '../components/Icon'
import { useProfile } from '../state/profile'
import { usePool, type PoolItem } from '../state/pool'

type Sort = 'Hot' | 'Top' | 'New'

const minsAgo = (iso: string) => Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 60_000))
const catColor = (c: string) => CATEGORY_COLOR[c as Category] ?? 'var(--green)'

export function PoolScreen({ onConnect }: { onConnect: () => void }) {
  const { status, balance, hasVoted } = useProfile()
  const { items, loading, error, vote } = usePool()
  const [sort, setSort] = useState<Sort>('Hot')
  const [flash, setFlash] = useState<string | null>(null)
  const connected = status === 'connected'

  const totalWeight = useMemo(() => items.reduce((s, b) => s + b.weight, 0), [items])
  const list = useMemo(() => {
    const arr = [...items]
    if (sort === 'Top') arr.sort((a, b) => b.prize - a.prize)
    else if (sort === 'New') arr.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    else arr.sort((a, b) => b.weight - a.weight || b.votes - a.votes)
    return arr
  }, [items, sort])

  async function onVote(id: string) {
    const res = await vote(id)
    if (res === 'connect') onConnect()
    else if (res === 'nobalance') { setFlash('you need $BMAXX in your wallet to vote'); setTimeout(() => setFlash(null), 2400) }
    else if (res === 'error') { setFlash("that didn't go through — try again"); setTimeout(() => setFlash(null), 2400) }
  }

  return (
    <div className="screen">
      {connected ? (
        <div className="votebar">
          <div className="votebar__l">
            <Icon name="up" size={15} fill />
            <span>1 vote this round · weight <b>{compact(balance)}</b></span>
          </div>
          <span className={`votebar__tag ${hasVoted ? 'is-on' : ''}`}>{hasVoted ? 'voted — switch anytime' : 'pick one'}</span>
        </div>
      ) : (
        <button className="votebar votebar--cta" onClick={onConnect}>
          <Icon name="wallet" size={15} />
          <span>connect to vote — your bag = your weight</span>
          <Icon name="chevron" size={15} />
        </button>
      )}

      {flash && <div className="poolflash">{flash}</div>}

      <div className="segctl" role="tablist">
        {(['Hot', 'Top', 'New'] as Sort[]).map((s) => (
          <button key={s} role="tab" aria-selected={sort === s} className={`segctl__btn ${sort === s ? 'is-on' : ''}`} onClick={() => setSort(s)}>{s}</button>
        ))}
      </div>

      {loading ? (
        <div className="poolmsg">loading the pool…</div>
      ) : error ? (
        <div className="poolmsg">couldn't reach the pool. is the backend running?</div>
      ) : list.length === 0 ? (
        <div className="poolempty">
          <span className="emptybag__icon"><Icon name="bolt" size={28} /></span>
          <p className="poolempty__t">pool's empty</p>
          <p className="poolempty__s">be the first degen to drop a bounty this round.</p>
        </div>
      ) : (
        <div className="poollist">
          {list.map((b, i) => (
            <Card
              key={b.id}
              b={b}
              rank={i + 1}
              share={totalWeight ? (b.weight / totalWeight) * 100 : 0}
              hot={sort === 'Hot' && i < 2 && b.weight > 0}
              onVote={() => onVote(b.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function Card({ b, rank, share, hot, onVote }: { b: PoolItem; rank: number; share: number; hot: boolean; onVote: () => void }) {
  const color = catColor(b.category)
  const handle = b.author?.username ?? 'anon'
  return (
    <article className="bcard rise" style={{ animationDelay: `${Math.min(rank * 0.04, 0.3)}s` }}>
      <span className="bcard__rail" style={{ background: color }} />
      <div className="bcard__head">
        <span className="chip chip--soft" style={{ color }}>
          <span className="bcard__dot" style={{ background: color }} /> {b.category}
        </span>
        {hot && <span className="chip chip--hot"><Icon name="flame" size={11} fill /> HOT</span>}
        <span className="bcard__rank">#{rank}</span>
      </div>

      <p className="bcard__text">{b.text}</p>

      <div className="bcard__foot">
        <span className="who who--xs">
          <img className="who__avatar" src={avatar(b.author?.avatarSeed ?? handle)} alt="" width={20} height={20} />
          <span className="who__name">@{handle}</span>
          <span className="who__time">· {ago(minsAgo(b.createdAt))}</span>
        </span>

        <button className={`back ${b.votedByMe ? 'is-on' : ''}`} onClick={onVote} aria-pressed={b.votedByMe}>
          <Icon name="up" size={15} fill={b.votedByMe} strokeWidth={2.2} />
          <span>{compact(b.votes)}</span>
        </button>
      </div>

      <div className="bcard__odds">
        <span className="bcard__oddsbar"><span style={{ width: `${Math.min(share, 100)}%`, background: color }} /></span>
        <span className="bcard__oddsval">{share.toFixed(1)}% share · ${b.prize} prize</span>
      </div>
    </article>
  )
}
