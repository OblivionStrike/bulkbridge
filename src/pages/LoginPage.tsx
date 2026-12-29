import { CircleCheck } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { AuthShell } from '../components/AuthShell'
import { Button } from '../components/Button'
import { Field } from '../components/Field'
import { Notice } from '../components/Notice'
import { PasswordField } from '../components/PasswordField'
import { useAuth } from '../context/AuthContext'

export function LoginPage() {
  const { signedIn, signIn, signInDemo } = useAuth()
  const state = useLocation().state as { from?: string; registeredEmail?: string } | null
  const [errors, setErrors] = useState<{ identifier?: string; password?: string }>({})

  if (signedIn) return <Navigate to={state?.from ?? '/dashboard'} replace />

  return (
    <AuthShell title="Welcome back" subtitle="Log in to manage your store's purchasing.">
      {state?.registeredEmail && (
        <p role="status" className="mt-5 flex gap-2.5 rounded-control bg-success/10 p-3.5 text-[13px]">
          <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
          <span><b className="font-semibold">Account created.</b> Enter your password to log in.</span>
        </p>
      )}
      <form noValidate className="mt-6 space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          const data = new FormData(e.currentTarget)
          const identifier = String(data.get('identifier')).trim()
          const password = String(data.get('password'))
          const next: typeof errors = {}
          if (!identifier) next.identifier = 'Enter your email or mobile number'
          if (!password) next.password = 'Enter your password'
          if (!next.identifier && !next.password) {
            const result = signIn(identifier, password)
            if (result === 'unknown') next.identifier = 'No account found with this email or mobile number. Check it, or sign up below.'
            if (result === 'wrong-password') next.password = 'Incorrect password. Please try again.'
          }
          setErrors(next)
        }}>
        <Field label="Email or mobile number" name="identifier" autoComplete="username" defaultValue={state?.registeredEmail} error={errors.identifier} />
        <PasswordField error={errors.password} autoComplete="current-password" />
        <Button type="submit" className="w-full">Log In</Button>
      </form>
      <Button variant="secondary" className="mt-3 w-full" onClick={signInDemo}>Use Demo Account</Button>
      <p className="mt-5 text-center">Don't have an account? <Link to="/signup" state={state} className="rounded font-semibold text-teal underline-offset-2 hover:underline">Sign Up</Link></p>
      <Notice className="mt-5">This is a prototype. Accounts exist only in this browser, and the demo account accepts any password.</Notice>
    </AuthShell>
  )
}
