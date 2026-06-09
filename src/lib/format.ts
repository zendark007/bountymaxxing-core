export const usd = (n: number) =>
  '$' + n.toLocaleString('en-US', { maximumFractionDigits: 0 })

export const compact = (n: number) =>
  Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n)

export const ago = (min: number) => {
  if (min < 60) return `${min}m ago`
  const h = Math.floor(min / 60)
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

export const pad = (n: number) => String(n).padStart(2, '0')
