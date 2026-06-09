import { Icon, type IconName } from '../components/Icon'
import { compact } from '../lib/format'
import { POST_MIN, MAX_IDEAS_PER_ROUND, MAX_PRIZE, SUBMITTER_CUT, ROUND_MINUTES, FAST_ROUND_MINUTES } from '../data/config'

const STEPS: { n: string; icon: IconName; title: string; body: string }[] = [
  { n: '01', icon: 'wallet', title: 'ape in, get a bag', body: 'buy $BMAXX. your bag = your weight. no bag, no voice. simple as.' },
  { n: '02', icon: 'plus', title: 'drop unhinged ideas', body: `hold ${compact(POST_MIN)}+ and you can post bounties. pick the prize (up to $${MAX_PRIZE}). ${MAX_IDEAS_PER_ROUND} ideas per round so nobody spams the pool.` },
  { n: '03', icon: 'up', title: 'one vote, your whole bag', body: 'you get ONE vote per round, weighted by everything you hold. back your favorite — switch it anytime before the clock hits zero.' },
  { n: '04', icon: 'target', title: `every ${ROUND_MINUTES} min, one drops`, body: `at round end the selector funds one idea, weighted by the bags behind it. the first rounds run ${FAST_ROUND_MINUTES} min to get cooking fast.` },
  { n: '05', icon: 'gift', title: 'someone does the thing', body: 'the funded bounty goes live on go.fun (escrow on Solana). any degen claims it by doing the deed + uploading proof — pump.fun reviews it and releases the payout.' },
  { n: '06', icon: 'flame', title: 'it goes viral, fees print', body: 'proof clip goes viral → new holders ape → trading fees refill the treasury → funds the next round. the flywheel spins. wagmi.' },
]

export function HowScreen() {
  const reward = Math.round(SUBMITTER_CUT * 100)
  return (
    <div className="screen">
      <div className="howhero">
        <span className="howhero__tag">the autismocracy explained</span>
        <h2 className="howhero__title">a money printer<br />for unhinged ideas</h2>
        <p className="howhero__sub">holders dream up dares. the room funds the best one every round. real money, real proof, real clout. you just have to not be a coward.</p>
      </div>

      <div className="steps">
        {STEPS.map((s, i) => (
          <div className="step rise" key={s.n} style={{ animationDelay: `${i * 0.05}s` }}>
            <span className="step__rail" />
            <div className="step__num">{s.n}</div>
            <div className="step__icon"><Icon name={s.icon} size={20} /></div>
            <div className="step__body">
              <h3 className="step__title">{s.title}</h3>
              <p className="step__text">{s.body}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="rules">
        <h3 className="rules__h"><Icon name="check" size={16} /> the rules (cope)</h3>
        <Rule k={`hold ${compact(POST_MIN)}+`} v="to post ideas" />
        <Rule k="1 vote / round" v="weighted by your whole bag" />
        <Rule k={`${MAX_IDEAS_PER_ROUND} ideas / round`} v="per wallet, no spam" />
        <Rule k={`$${MAX_PRIZE} max prize`} v="you set it when you post" />
        <Rule k={`${reward}% to the poster`} v="if your idea gets chosen, you eat" />
        <Rule k="filter + human veto" v="nothing illegal or unsafe gets funded" last />
      </div>

      <div className="howcta">
        <Icon name="bolt" size={18} />
        <span>tl;dr: hold coin → post or vote → watch the clock → someone does something insane → number go up</span>
      </div>
    </div>
  )
}

function Rule({ k, v, last }: { k: string; v: string; last?: boolean }) {
  return (
    <div className={`rule ${last ? 'rule--last' : ''}`}>
      <span className="rule__k">{k}</span>
      <span className="rule__v">{v}</span>
    </div>
  )
}
