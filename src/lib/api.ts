// Thin client for the BOUNTYMAXXING backend. Sends the session cookie.
const BASE = (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:8787'

export class ApiError extends Error {
  status: number
  body: any
  constructor(status: number, body: any) {
    super(body?.error || `http_${status}`)
    this.status = status
    this.body = body
  }
}

export async function api<T = any>(path: string, opts: RequestInit = {}): Promise<T> {
  const res = await fetch(BASE + path, {
    credentials: 'include',
    // ngrok-skip-browser-warning bypasses ngrok-free's HTML interstitial on API calls
    headers: { 'content-type': 'application/json', 'ngrok-skip-browser-warning': 'true', ...(opts.headers || {}) },
    ...opts,
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(res.status, json)
  return json as T
}
