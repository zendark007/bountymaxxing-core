// Category model + colors used across the app.
// The BOUNTIES array below is ONLY used by the offline `?demo` preview
// (src/state/pool.ts). The real app reads everything from the backend.

export type Category = 'STUNT' | 'IRL' | 'CREATIVE' | 'ENDURANCE' | 'SOCIAL' | 'CHAOS'

export interface Bounty {
  id: string
  author: string
  text: string
  category: Category
  votes: number
  postedMin: number
}

export const CATEGORY_COLOR: Record<Category, string> = {
  STUNT: 'var(--green)',
  IRL: 'var(--blue)',
  CREATIVE: 'var(--amber)',
  ENDURANCE: 'var(--green-soft)',
  SOCIAL: 'var(--blue)',
  CHAOS: 'var(--red)',
}

// demo-only sample pool (shown when the URL has ?demo)
export const BOUNTIES: Bounty[] = [
  { id: 'd1', author: 'gigachad_gm', text: 'Get the $BMAXX ticker tattooed on your knuckles and film the entire session, no cuts.', category: 'STUNT', votes: 9, postedMin: 12 },
  { id: 'd2', author: 'frogfren', text: 'Cold plunge in a public fountain holding a sign that reads "FUNDED BY BOUNTYMAXXING".', category: 'IRL', votes: 7, postedMin: 23 },
  { id: 'd3', author: 'mcnugget', text: 'Order 100 McChickens at one drive-thru and hand them to strangers in the parking lot.', category: 'CHAOS', votes: 6, postedMin: 34 },
  { id: 'd4', author: 'banana_runner', text: 'Run a full marathon in a banana costume. Livestream every single kilometer.', category: 'ENDURANCE', votes: 5, postedMin: 41 },
  { id: 'd5', author: 'pigeon_pilled', text: 'Read the BOUNTYMAXXING thesis out loud to a pigeon in a public park for 5 minutes.', category: 'SOCIAL', votes: 4, postedMin: 66 },
]
