import { Bell, BellRing } from 'lucide-react'
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { BackLink } from '../components/BackLink'
import { Badge } from '../components/Badge'
import { Button, ButtonLink } from '../components/Button'
import { EmptyState } from '../components/EmptyState'
import { ProductSummary } from '../components/ProductSummary'
import { SignInPrompt } from '../components/SignInPrompt'
import { useAuth } from '../context/AuthContext'
import { useOrders } from '../context/OrdersContext'
import { findGroupForProduct } from '../data/groupOrders'
import { findProduct } from '../data/products'
import { rupees } from '../lib/format'

export function ProductDetailPage() {
  const product = findProduct(useParams().id)
  const { signedIn } = useAuth()
  const [prompting, setPrompting] = useState(false)
  const { watchlist, toggleWatch } = useOrders()
  if (!product) return <EmptyState title="Product not found"><ButtonLink to="/products" className="mt-3">Browse Products</ButtonLink></EmptyState>

  const group = findGroupForProduct(product.id)
  const watching = watchlist.includes(product.id)
  return (
    <>
      <BackLink to="/products">Browse Products</BackLink>
      <ProductSummary product={product} badge={group ? <Badge tone="teal">Group available</Badge> : <Badge tone="grey">No open group</Badge>}>
        <div className="mt-6 border-t border-line pt-5">
          <p className="text-xs text-slate">Regular price (sample estimate)</p>
          <p className="mt-0.5 text-2xl font-bold text-navy">{product.regularPrice !== null ? rupees(product.regularPrice) : 'Not available'}</p>
          {group
            ? <ButtonLink to={`/group-buying/${group.id}`} className="mt-5">View Group Order</ButtonLink>
            : <>
                <p className="mt-4 max-w-md">No stores are combining orders for this exact pack size yet. Save your interest and it will show here when a group opens.</p>
                <Button variant={watching ? 'secondary' : 'primary'} className="mt-4" aria-pressed={watching} onClick={() => (signedIn ? toggleWatch(product.id) : setPrompting(true))}>
                  {watching ? <><BellRing className="size-4" />Interest Saved</> : <><Bell className="size-4" />I'm Interested</>}
                </Button>
                <p className="mt-2 text-xs text-slate">Simulated: saved in this browser only.</p>
              </>}
        </div>
      </ProductSummary>
      {prompting && (
        <SignInPrompt title="Log in to save your interest" text="Browsing is open to everyone. Saving interest is linked to your store, so you need an account first. We'll bring you back to this product."
          product={product} from={`/products/${product.id}`} onClose={() => setPrompting(false)} />
      )}
    </>
  )
}
