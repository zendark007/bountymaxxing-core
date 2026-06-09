const ITEMS = [
  '🟢 @wetsuit_will claimed $1,500',
  '⚡ new bounty staked +42K $BMAXX',
  '🔥 “marathon in a banana suit” hit 766 votes',
  '🟢 drop #188 funded → $880',
  '📈 24h volume +18%',
  '🎯 14 attempts on the live bounty',
  '🟢 @spray_sasha claimed $1,100',
  '⚡ 6,204 holders and climbing',
]

export function Ticker() {
  const row = [...ITEMS, ...ITEMS]
  return (
    <div className="ticker" aria-hidden>
      <div className="ticker__track">
        {row.map((t, i) => (
          <span className="ticker__item" key={i}>
            {t}<span className="ticker__sep">//</span>
          </span>
        ))}
      </div>
    </div>
  )
}
