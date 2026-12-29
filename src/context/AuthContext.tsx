import { createContext, useContext, useState, type ReactNode } from 'react'
import { checkPassword, hashPassword, type PasswordHash } from '../lib/password'
import { normaliseMobile } from '../lib/format'
import { load, save } from '../lib/storage'
import type { StoreProfile } from '../types'

// Simulated accounts, kept only in this browser.
export const DEMO_PROFILE: StoreProfile = {
  storeName: 'XYZ Store',
  ownerName: 'Demo Owner',
  mobile: '9000000000',
  email: 'demo@bulkbridge.example',
  address: 'Shop 4, Main Market Road',
  locality: 'Laxmi Nagar',
  pinCode: '110092',
  orderingMethod: 'Online',
  notifications: { groupUpdates: true, deliveryAlerts: true, newGroups: false },
}

export const DEMO_ID = 'demo'

interface Account {
  id: string
  profile: StoreProfile
  /** Null only for the demo account, which accepts any password. */
  password: PasswordHash | null
}

const ACCOUNTS_KEY = 'bulkbridge.accounts.v1'
const SESSION_KEY = 'bulkbridge.session.v2'

/** Messages keyed by the field they belong to; empty when there is nothing to fix. */
export type Conflicts = { email?: string; mobile?: string }
export type SignInResult = 'ok' | 'unknown' | 'wrong-password'

interface Auth {
  accountId: string | null
  profile: StoreProfile
  signedIn: boolean
  signIn: (identifier: string, password: string) => SignInResult
  signInDemo: () => void
  /** Creates the account without signing in. */
  signUp: (profile: StoreProfile, password: string) => Conflicts
  signOut: () => void
  updateProfile: (profile: StoreProfile) => Conflicts
}

const AuthContext = createContext<Auth | null>(null)

const sameEmail = (a: string, b: string) => a.toLowerCase() === b.toLowerCase()

/** The demo account's original email and number always belong to it, even after its profile is edited. */
const logins = (a: Account) => (a.id === DEMO_ID ? [a.profile, DEMO_PROFILE] : [a.profile])

function initialAccounts(): Account[] {
  const saved = load<Account[]>(ACCOUNTS_KEY) ?? []
  return saved.some((a) => a.id === DEMO_ID) ? saved : [{ id: DEMO_ID, profile: DEMO_PROFILE, password: null }, ...saved]
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [accounts, setAccounts] = useState(initialAccounts)
  const [sessionId, setSessionId] = useState(() => load<string>(SESSION_KEY))
  const current = accounts.find((a) => a.id === sessionId)

  const store = (next: Account[]) => {
    setAccounts(next)
    save(ACCOUNTS_KEY, next)
  }
  const startSession = (id: string | null) => {
    setSessionId(id)
    save(SESSION_KEY, id)
  }
  const conflicts = (profile: StoreProfile, ownId?: string): Conflicts => {
    const others = accounts.filter((a) => a.id !== ownId).flatMap(logins)
    return {
      ...(others.some((p) => sameEmail(p.email, profile.email)) && { email: 'An account with this email already exists' }),
      ...(others.some((p) => p.mobile === profile.mobile) && { mobile: 'An account with this mobile number already exists' }),
    }
  }

  const value: Auth = {
    accountId: current?.id ?? null,
    profile: current?.profile ?? DEMO_PROFILE,
    signedIn: current !== undefined,
    signIn(identifier, password) {
      const mobile = normaliseMobile(identifier)
      const account = accounts.find((a) => logins(a).some((p) => sameEmail(p.email, identifier.trim()) || p.mobile === mobile))
      if (!account) return 'unknown'
      if (account.password && !checkPassword(password, account.password)) return 'wrong-password'
      startSession(account.id)
      return 'ok'
    },
    signInDemo: () => startSession(DEMO_ID),
    signUp(profile, password) {
      const found = conflicts(profile)
      if (!Object.keys(found).length) store([...accounts, { id: `store-${Date.now()}`, profile, password: hashPassword(password) }])
      return found
    },
    signOut: () => startSession(null),
    updateProfile(profile) {
      const found = conflicts(profile, sessionId ?? undefined)
      if (!Object.keys(found).length) store(accounts.map((a) => (a.id === sessionId ? { ...a, profile } : a)))
      return found
    },
  }
  return <AuthContext value={value}>{children}</AuthContext>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
