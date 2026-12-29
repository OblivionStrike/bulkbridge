import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { AuthShell } from '../components/AuthShell'
import { Button } from '../components/Button'
import { Notice } from '../components/Notice'
import { PasswordField } from '../components/PasswordField'
import { ProfileFields, readProfile, validateProfile, type ProfileErrors } from '../components/ProfileFields'
import { DEMO_PROFILE, useAuth } from '../context/AuthContext'

export function SignUpPage() {
  const { signedIn, signUp } = useAuth()
  const navigate = useNavigate()
  const state = useLocation().state as { from?: string } | null
  const [errors, setErrors] = useState<ProfileErrors>({})
  const errorCount = Object.values(errors).filter(Boolean).length

  if (signedIn) return <Navigate to={state?.from ?? '/dashboard'} replace />

  return (
    <AuthShell wide title="Create your store account" subtitle="Tell us about your store. All fields are required.">
      <form noValidate className="mt-6 space-y-4"
        onInput={(e) => {
          const { name } = e.target as HTMLInputElement
          if (errors[name]) setErrors({ ...errors, [name]: undefined })
        }}
        onSubmit={(e) => {
          e.preventDefault()
          const form = e.currentTarget
          const data = new FormData(form)
          const details = readProfile(data)
          const password = String(data.get('password'))
          const confirmation = String(data.get('confirmPassword'))

          let found = validateProfile(details)
          if (!password) found.password = 'Enter a password'
          else if (password.length < 6) found.password = 'Use at least 6 characters'
          if (!confirmation) found.confirmPassword = 'Enter your password again'
          else if (confirmation !== password) found.confirmPassword = 'Passwords do not match'
          if (!Object.keys(found).length) found = signUp({ ...details, notifications: DEMO_PROFILE.notifications }, password)

          setErrors(found)
          const first = [...form.elements].find((el) => el instanceof HTMLInputElement && found[el.name])
          if (first) (first as HTMLInputElement).focus()
          else navigate('/login', { state: { ...state, registeredEmail: details.email } })
        }}>
        <ProfileFields errors={errors}>
          <PasswordField error={errors.password} autoComplete="new-password" />
          <PasswordField label="Confirm Password" name="confirmPassword" error={errors.confirmPassword} autoComplete="new-password" />
        </ProfileFields>
        <Notice>This is a prototype. Your account is saved only in this browser, so please don't reuse a password from another site.</Notice>
        <p role="alert" className="text-[13px] font-medium text-danger empty:hidden">
          {errorCount > 0 && `Please fix ${errorCount === 1 ? 'the highlighted field' : `the ${errorCount} highlighted fields`} to continue.`}
        </p>
        <Button type="submit" className="w-full">Create Account</Button>
      </form>
      <p className="mt-5 text-center">Already have an account? <Link to="/login" state={state} className="rounded font-semibold text-teal underline-offset-2 hover:underline">Log In</Link></p>
    </AuthShell>
  )
}
