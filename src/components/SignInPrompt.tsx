import type { Product } from '../types'
import { Button, ButtonLink } from './Button'
import { Modal } from './Modal'
import { ProductLine } from './ProductImage'

interface Props {
  title: string
  text: string
  product: Product
  /** Where to return after logging in or signing up. */
  from: string
  onClose: () => void
}

/** Shown when a visitor tries something that needs an account. */
export function SignInPrompt({ title, text, product, from, onClose }: Props) {
  return (
    <Modal title={title} onClose={onClose}>
      {(close) => (
        <>
          <div className="mt-4 rounded-control border border-line p-3"><ProductLine product={product} /></div>
          <p className="mt-4">{text}</p>
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <ButtonLink to="/login" state={{ from }} variant="secondary">Log In</ButtonLink>
            <ButtonLink to="/signup" state={{ from }}>Sign Up</ButtonLink>
          </div>
          <Button variant="ghost" className="mt-2 w-full" onClick={close}>Keep Browsing</Button>
        </>
      )}
    </Modal>
  )
}
