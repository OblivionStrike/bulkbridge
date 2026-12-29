import { CircleCheck, Minus, Plus, Snowflake, Truck } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useOrders } from '../context/OrdersContext'
import { getProduct } from '../data/products'
import { formatDate, addDays, number, rupees, unitPrice } from '../lib/format'
import { priceAt, viewGroup } from '../lib/purchasing'
import type { GroupOrder } from '../types'
import { Button, ButtonLink } from './Button'
import { Modal } from './Modal'
import { ProductLine } from './ProductImage'
import { ProgressBar } from './ProgressBar'
import { SignInPrompt } from './SignInPrompt'

interface Props { group: GroupOrder; onClose: () => void }

/** Every Join button opens this. Visitors are asked to log in; shops get the order form. */
export function JoinGroupModal(props: Props) {
  const { signedIn } = useAuth()
  if (signedIn) return <JoinForm {...props} />
  return (
    <SignInPrompt
      title="Log in to join this group"
      text="Browsing is open to everyone. Joining a group places an order for your store, so you need an account first. We'll bring you back to this group."
      product={getProduct(props.group.productId)}
      from={`/group-buying/${props.group.id}`}
      onClose={props.onClose}
    />
  )
}

function JoinForm({ group, onClose }: Props) {
  const { orders, joinGroup } = useOrders()
  const { profile } = useAuth()
  const product = getProduct(group.productId)
  const view = viewGroup(group, orders)
  const [editing] = useState(view.myOrder !== undefined)
  const max = group.targetQty - group.othersQty
  const min = Math.min(group.minQty, max)
  const [text, setText] = useState(String(view.myOrder?.qty ?? min))
  const [chilledOk, setChilledOk] = useState(!product.coldChain || editing)
  const [orderId, setOrderId] = useState<string | null>(null)

  const qty = Number(text)
  const valid = text !== '' && Number.isInteger(qty) && qty >= min && qty <= max
  const combined = Math.min(group.targetQty, group.othersQty + (valid ? qty : 0))
  const price = priceAt(group, combined)
  const goods = valid ? price * qty : 0
  const step = (by: number) => setText(String(Math.min(max, Math.max(min, (Number.isFinite(qty) ? Math.round(qty) : min) + by))))

  return (
    <Modal
      title={orderId ? (editing ? 'Quantity updated' : "You've joined the group") : editing ? 'Edit your quantity' : 'Join this group order'}
      onClose={onClose}
    >
      {(close) => orderId ? (
          <div role="status">
            <div className="mt-4 flex gap-3 rounded-control bg-success/10 p-4">
              <CircleCheck className="mt-0.5 size-5 shrink-0 text-success" aria-hidden />
              <p>
                <b className="font-semibold">{number(qty)} packs</b> of {product.name} ({product.packSize}) are in the group as order <b className="font-semibold">{orderId}</b>.
                {view.filled ? ' The group is now full and is waiting for supplier confirmation.' : ' No payment has been taken.'}
              </p>
            </div>
            <div className="my-5">
              <p className="mb-2 flex justify-between text-[13px]"><span>{number(view.combined)} of {number(group.targetQty)} packs</span><span className="font-medium">{view.pct}%</span></p>
              <ProgressBar pct={view.pct} label="Group progress" />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <Button variant="secondary" onClick={close}>Done</Button>
              <ButtonLink to={`/orders/${orderId}`}>View Order</ButtonLink>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (valid && chilledOk) setOrderId(joinGroup(group.id, qty))
            }}
          >
            <div className="mt-4 rounded-control border border-line p-3"><ProductLine product={product} /></div>

            <div className="mt-5 flex items-center justify-between gap-4">
              <label htmlFor="qty" className="font-medium">
                Your quantity
                <span className="block text-xs font-normal text-slate">{number(min)} to {number(max)} packs</span>
              </label>
              <div className="flex">
                <button type="button" onClick={() => step(-group.step)} disabled={valid && qty <= min} aria-label={`Decrease by ${group.step}`} className="flex size-11 items-center justify-center rounded-l-control border border-line text-navy hover:bg-canvas disabled:text-slate/40"><Minus className="size-4" /></button>
                <input id="qty" inputMode="numeric" autoComplete="off" value={text} onChange={(e) => setText(e.target.value.replace(/\D/g, '').slice(0, 5))} aria-invalid={!valid} aria-describedby="qty-error"
                  className="h-11 w-18 border-y border-line text-center text-base font-semibold text-navy focus:bg-teal-soft/50" />
                <button type="button" onClick={() => step(group.step)} disabled={valid && qty >= max} aria-label={`Increase by ${group.step}`} className="flex size-11 items-center justify-center rounded-r-control border border-line text-navy hover:bg-canvas disabled:text-slate/40"><Plus className="size-4" /></button>
              </div>
            </div>
            <p id="qty-error" role="alert" className="mt-1.5 min-h-5 text-right text-xs text-danger">{!valid && `Enter a quantity from ${number(min)} to ${number(max)}.`}</p>

            <dl className="space-y-2 border-t border-line pt-4" aria-live="polite">
              <div className="flex justify-between"><dt className="text-slate">Estimated price per pack</dt><dd className="tabular-nums">{unitPrice(price)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate">Goods</dt><dd className="tabular-nums">{rupees(goods)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate">Delivery charge</dt><dd className="tabular-nums">{group.deliveryFee ? rupees(group.deliveryFee) : 'Free'}</dd></div>
              <div className="flex items-baseline justify-between border-t border-line pt-3"><dt className="font-semibold text-navy">Estimated total</dt><dd className="text-xl font-bold tabular-nums text-navy" data-testid="total">{rupees(valid ? goods + group.deliveryFee : 0)}</dd></div>
            </dl>

            <p className="mt-4 flex gap-2.5 text-[13px] text-slate">
              <Truck className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>To {profile.storeName}, {profile.locality} {profile.pinCode}. Expected by {formatDate(addDays(new Date(), group.closesInDays + 4))} if the group fills.</span>
            </p>
            {product.coldChain && (
              <label className="mt-3 flex cursor-pointer gap-2.5 rounded-control bg-teal-soft/60 p-3 text-[13px]">
                <input type="checkbox" checked={chilledOk} onChange={(e) => setChilledOk(e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-teal" />
                <span><Snowflake className="mr-1 inline size-3.5 text-teal" aria-hidden />My shop has a refrigerator and can receive chilled goods.</span>
              </label>
            )}
            <p className="mt-3 text-xs text-slate">This price is an estimate. The supplier has not confirmed it, and no payment is taken in this demo.</p>
            <Button type="submit" className="mt-4 w-full" disabled={!valid || !chilledOk}>{editing ? 'Save Quantity' : 'Confirm Participation'}</Button>
          </form>
        )}
    </Modal>
  )
}
