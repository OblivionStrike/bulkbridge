/** Storage key for one account's data. The demo account uses the plain key. */
export const accountKey = (key: string, accountId: string | null) => (accountId && accountId !== 'demo' ? `${key}.${accountId}` : key)

// localStorage can be missing or full (private windows, embedded frames), so the
// demo falls back to in-memory state instead of failing.
export function load<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

export function save(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* keep working in memory */
  }
}
