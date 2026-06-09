import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { useRoundClock } from '../state/round'
import { pad, usd, compact } from '../lib/format'
import { useGet } from '../lib/useGet'
import { avatar } from '../lib/avatar'
import { Icon } from '../components/Icon'

interface LiveBounty {
  id: string
  text: string
  category: string
  prize: number
  votes: number
  goUrl?: string | null
  author?: { username: string; avatarSeed: string }
}
interface Stats { paidOut: number }

export function DropScreen({ onGoPool }: { onGoPool: () => void }) {
  const { m, s, progress, number, poolCount, activeUsers, live } = useRoundClock()
  const [tick, setTick] = useState(0)
  useEffect(() => { const id = setInterval(() => setTick((t) => t + 1), 20_000); return () => clearInterval(id) }, [])
  const { data: liveData } = useGet<{ live: LiveBounty | null }>('/live', [tick])
  const { data: stats } = useGet<Stats>('/stats', [tick])
  const liveBounty = liveData?.live ?? null

  return (
    <div className="screen">
      <motion.section className="clockcard" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
        <div className="clockcard__head">
          <span className="pill pill--live"><span className="live-dot" /> ROUND #{number}</span>
          {live
            ? activeUsers > 0 && <span className="pill pill--ghost"><span className="onlinedot" /> {compact(activeUsers)} watching</span>
            : <span className="pill pill--ghost">not started yet</span>}
        </div>

        {live ? (
          <div className="clockcard__digits" aria-label={`${m} minutes ${s} seconds`}>
            <span className="seg-ghost">88:88</span>
            <span className="seg-live">{pad(m)}:{pad(s)}</span>
          </div>
        ) : (
          <div className="clocksoon">STARTS SOON</div>
        )}

        <div className="clockcard__bar"><div className="clockcard__fill" style={{ width: `${(live ? progress : 0) * 100}%` }} /></div>

        <div className="clockcard__stats">
          <div className="ministat">
            <span className="ministat__k">PAID OUT</span>
            <span className="ministat__v ministat__v--amber">{stats ? usd(stats.paidOut) : '—'}</span>
          </div>
          <div className="ministat">
            <span className="ministat__k">IN THE POOL</span>
            <button className="ministat__v ministat__v--link" onClick={onGoPool}>{poolCount} bounties →</button>
          </div>
        </div>
      </motion.section>

      <p className="screen__lede">
        every <b>{number <= 4 ? '15' : '30'} min</b>, the room funds one unhinged idea. hold $BMAXX,
        drop a bounty, back your fav with your bag. when the clock hits zero, someone has to actually do it.
      </p>

      <SectionLabel icon="bolt" text="live on GO right now" accent="amber" />
      {liveBounty ? <LiveCard b={liveBounty} /> : <LiveEmpty m={m} s={s} roundLive={live} />}
    </div>
  )
}

function LiveCard({ b }: { b: LiveBounty }) {
  return (
    <motion.article className="livecard" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.05 }}>
      <div className="livecard__rail" />
      <div className="livecard__top">
        <span className="chip chip--cat">{b.category}</span>
        <span className="livecard__left"><Icon name="bolt" size={13} fill /> live now</span>
      </div>
      <p className="livecard__title">“{b.text}”</p>
      <div className="livecard__row">
        <div className="livecard__prize">
          <span className="livecard__prizek">PRIZE POOL</span>
          <span className="livecard__prizev">{usd(b.prize)}</span>
        </div>
        {b.author && (
          <div className="who">
            <img className="who__avatar" src={avatar(b.author.avatarSeed)} alt="" width={24} height={24} />
            <div className="who__col">
              <span className="who__by">posted by</span>
              <span className="who__name">@{b.author.username}</span>
            </div>
          </div>
        )}
      </div>
      <a
        className="btn btn--amber btn--block"
        href={b.goUrl ?? 'https://go.fun'}
        target="_blank"
        rel="noreferrer"
      >
        <Icon name="gift" size={17} /> Claim it on go.fun →
      </a>
    </motion.article>
  )
}

function LiveEmpty({ m, s, roundLive }: { m: number; s: number; roundLive: boolean }) {
  return (
    <div className="liveempty">
      <span className="liveempty__icon"><Icon name="clock" size={26} /></span>
      <p className="liveempty__t">{roundLive ? 'no bounty live yet' : 'rounds start soon'}</p>
      <p className="liveempty__s">
        {roundLive
          ? <>this round drops in <b>{pad(m)}:{pad(s)}</b>. stack the pool till then.</>
          : <>drop your ideas now so the pool is loaded the second the clock starts.</>}
      </p>
    </div>
  )
}

export function SectionLabel({ icon, text, accent }: { icon: 'bolt' | 'clock' | 'flame' | 'trophy' | 'user'; text: string; accent?: 'amber' }) {
  return (
    <div className={`seclabel ${accent ? 'seclabel--amber' : ''}`}>
      <Icon name={icon} size={15} strokeWidth={2.2} />
      <span>{text}</span>
    </div>
  )
}
