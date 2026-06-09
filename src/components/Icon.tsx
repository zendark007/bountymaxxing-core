type IconName =
  | 'target' | 'pool' | 'plus' | 'trophy' | 'user'
  | 'bolt' | 'flame' | 'clock' | 'up' | 'check'
  | 'x' | 'gift' | 'spark' | 'chevron' | 'wallet' | 'copy'

const P: Record<IconName, string> = {
  // line icons, 24x24, stroke = currentColor — consistent 2px weight reads as "designed"
  target: 'M12 3v3M12 18v3M3 12h3M18 12h3M12 16a4 4 0 100-8 4 4 0 000 8zM12 21a9 9 0 100-18 9 9 0 000 18z',
  pool: 'M4 7h16M4 12h16M4 17h10',
  plus: 'M12 5v14M5 12h14',
  trophy: 'M7 4h10v4a5 5 0 01-10 0V4zM7 6H4v1a3 3 0 003 3M17 6h3v1a3 3 0 01-3 3M9 16h6M10 20h4M12 16v4',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM5 20a7 7 0 0114 0',
  bolt: 'M13 3L5 13h6l-1 8 8-10h-6l1-8z',
  flame: 'M12 3c1 3 4 4 4 8a4 4 0 11-8 0c0-1 .5-2 1-2.5C9 10 12 8 12 3z',
  clock: 'M12 7v5l3 2M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  up: 'M12 5l7 8h-4v6H9v-6H5l7-8z',
  check: 'M5 12l4 4L19 7',
  x: 'M6 6l12 12M18 6L6 18',
  gift: 'M4 11h16v9H4v-9zM3 7h18v4H3V7zM12 7v13M12 7C9 7 7 6 7 4.5S9 3 12 7zM12 7c3 0 5-1 5-2.5S15 3 12 7z',
  spark: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2',
  chevron: 'M9 6l6 6-6 6',
  wallet: 'M3 7h16a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7zM3 7l2-3h11l2 3M17 13h.01',
  copy: 'M9 9h9a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1v-9a1 1 0 011-1zM5 15H4a1 1 0 01-1-1V4a1 1 0 011-1h10a1 1 0 011 1v1',
}

export function Icon({
  name, size = 22, className, fill = false, strokeWidth = 2,
}: { name: IconName; size?: number; className?: string; fill?: boolean; strokeWidth?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      fill={fill ? 'currentColor' : 'none'}
      stroke={fill ? 'none' : 'currentColor'}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={P[name]} />
    </svg>
  )
}

export type { IconName }
