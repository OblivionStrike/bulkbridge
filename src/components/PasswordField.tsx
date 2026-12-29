import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { Field } from './Field'

interface Props { error?: string; autoComplete: string; label?: string; name?: string }

export function PasswordField({ error, autoComplete, label = 'Password', name = 'password' }: Props) {
  const [show, setShow] = useState(false)
  const Icon = show ? EyeOff : Eye
  return (
    <Field label={label} name={name} type={show ? 'text' : 'password'} autoComplete={autoComplete} error={error}
      trailing={<button type="button" onClick={() => setShow(!show)} aria-label={`${show ? 'Hide' : 'Show'} ${label.toLowerCase()}`} className="absolute right-0 top-0 flex size-11 items-center justify-center rounded text-slate"><Icon className="size-4" /></button>} />
  )
}
