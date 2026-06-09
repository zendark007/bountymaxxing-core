// Deterministic 5x5 mirrored identicon as an inline SVG data URI.
// Phosphor-green palette so avatars sit inside the terminal aesthetic.

const PALETTE = ['#2bff88', '#6dffae', '#1f8f55', '#ffc53d', '#5cc8ff', '#ff5468']

function hash(str: string): number {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function avatar(seed: string): string {
  const h = hash(seed)
  const color = PALETTE[h % PALETTE.length]
  const cells: string[] = []
  // 5 cols x 5 rows, mirror left->right for a face-like glyph
  for (let y = 0; y < 5; y++) {
    for (let x = 0; x < 3; x++) {
      const bit = (h >> (y * 3 + x)) & 1
      if (!bit) continue
      const cols = x === 2 ? [2] : [x, 4 - x]
      for (const cx of cols) {
        cells.push(`<rect x="${cx * 8}" y="${y * 8}" width="8" height="8"/>`)
      }
    }
  }
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">` +
    `<rect width="40" height="40" fill="#0c140d"/>` +
    `<g fill="${color}" transform="translate(0 0)">${cells.join('')}</g>` +
    `</svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

// Generated procedural artwork for proof thumbnails (no external images).
export function proofArt(seed: string): string {
  const h = hash(seed)
  const c1 = PALETTE[h % PALETTE.length]
  const c2 = PALETTE[(h >> 5) % PALETTE.length]
  const rot = h % 360
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 110">` +
    `<defs><linearGradient id="g" gradientTransform="rotate(${rot} .5 .5)">` +
    `<stop offset="0" stop-color="${c1}" stop-opacity=".9"/>` +
    `<stop offset="1" stop-color="${c2}" stop-opacity=".15"/></linearGradient></defs>` +
    `<rect width="160" height="110" fill="#081009"/>` +
    `<rect width="160" height="110" fill="url(#g)" opacity=".5"/>` +
    `<circle cx="${30 + (h % 100)}" cy="${20 + (h % 60)}" r="38" fill="none" stroke="${c1}" stroke-width="1.5" opacity=".5"/>` +
    `<path d="M0 ${70 + (h % 20)} Q40 ${30 + (h % 40)} 80 ${60 + (h % 20)} T160 ${50 + (h % 30)}" fill="none" stroke="${c2}" stroke-width="2" opacity=".7"/>` +
    `</svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}
