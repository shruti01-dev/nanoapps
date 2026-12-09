import { useState, type CSSProperties } from 'react'
import { Check, Gift, Repeat, ShoppingBag, type LucideIcon } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ProductCard from '../components/ProductCard'
import ProductCardSkeleton from '../components/ProductCardSkeleton'
import { useCatalog } from '../lib/catalog'

type PriceFilter = 'all' | 'free' | 'one_time' | 'subscription'
type PayModel = Exclude<PriceFilter, 'all'>

const payModels: {
  id: PayModel
  label: string
  blurb: string
  detail: string
  Icon: LucideIcon
  bg: string
  accent: string
}[] = [
  {
    id: 'free',
    label: 'Free',
    blurb: 'No cost',
    detail: 'Browse products available at no cost.',
    Icon: Gift,
    bg: '#DDF3E8',
    accent: '#29966F',
  },
  {
    id: 'one_time',
    label: 'One-Time Purchase',
    blurb: 'Pay once',
    detail: 'Purchase once and use the product.',
    Icon: ShoppingBag,
    bg: '#FFF0D8',
    accent: '#E89821',
  },
  {
    id: 'subscription',
    label: 'Subscription',
    blurb: 'Monthly or yearly',
    detail: 'Access products through monthly or yearly plans.',
    Icon: Repeat,
    bg: '#F0E6FC',
    accent: '#8756C7',
  },
]

export default function Pricing() {
  const { products, loading, error, retry } = useCatalog()
  const [filter, setFilter] = useState<PriceFilter>('all')

  const visible = products.filter((product) => {
    if (filter === 'free') return product.is_free
    if (filter === 'one_time') return !product.is_free && product.pricing_model === 'one_time'
    if (filter === 'subscription') return product.pricing_model === 'subscription'
    return true
  })

  const choose = (next: Exclude<PriceFilter, 'all'>) => {
    setFilter((current) => (current === next ? 'all' : next))
  }

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Navbar />
      <main className="flex-1">
        <section className="border-b border-line px-4 py-12 min-[480px]:px-6 min-[480px]:py-16">
          <div className="mx-auto max-w-6xl">
            <h1 className="font-display text-3xl font-semibold text-ink">Pricing</h1>
            <p className="mt-2 text-sm text-ink/60">
              Pay once, or subscribe monthly or yearly. Free tools have no charge.
            </p>
          </div>
        </section>

        <section className="px-4 py-10 min-[480px]:px-6 min-[480px]:py-12">
          <div className="mx-auto max-w-6xl">
            <h2 className="font-display text-2xl font-semibold text-ink">Choose How You Pay</h2>
            <p className="mt-2 text-sm text-ink/60">Explore products based on your preferred payment model.</p>
            <div className="mt-8 grid grid-cols-3 items-stretch gap-2 sm:gap-4 lg:gap-6">
              {payModels.map((model) => {
                const selected = filter === model.id
                const Icon = model.Icon
                return (
                  <button
                    key={model.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => choose(model.id)}
                    className="bracket-card relative flex h-full min-w-0 flex-col items-center gap-1.5 px-1.5 py-3 text-center text-ink lg:items-start lg:gap-3 lg:p-8 lg:text-left"
                    style={{
                      appearance: 'none',
                      WebkitAppearance: 'none',
                      backgroundColor: model.bg,
                      backgroundImage: 'none',
                      borderStyle: 'solid',
                      borderColor: selected ? model.accent : model.bg,
                      borderWidth: 2,
                      '--bracket': model.accent,
                    } as CSSProperties}
                  >
                    {selected && (
                      <Check className="absolute right-1.5 top-1.5 lg:right-3 lg:top-3" size={16} strokeWidth={2.75} aria-hidden style={{ color: model.accent }} />
                    )}
                    <Icon size={22} strokeWidth={2} aria-hidden className="shrink-0" style={{ color: model.accent }} />
                    <span className="font-display text-xs font-semibold leading-tight text-ink sm:text-sm lg:text-xl">{model.label}</span>
                    <span className="text-[11px] leading-snug text-ink/70 sm:text-xs lg:text-sm">{model.blurb}</span>
                  </button>
                )
              })}
            </div>
            <p className="mt-4 text-sm font-medium leading-relaxed text-ink" aria-live="polite">
              {payModels.find((model) => model.id === filter)?.detail}
            </p>
          </div>
        </section>

        <section className="px-4 pb-14 min-[480px]:px-6 min-[480px]:pb-16">
          <div className="mx-auto max-w-6xl">
            <h2 className="font-display text-2xl font-semibold text-ink">Product prices</h2>
            {error && (
              <p className="mt-6 text-sm text-red-600">
                Could not load prices.{' '}
                <button type="button" className="font-medium text-teal underline" onClick={retry}>
                  Try again
                </button>
              </p>
            )}
            {!loading && !error && visible.length === 0 && (
              <p className="mt-6 text-sm text-ink/60">
                {filter === 'all' ? 'Nothing is listed here yet.' : 'Nothing in this group is listed yet.'}
              </p>
            )}
            <div className="mt-8 grid grid-cols-1 gap-6 min-[520px]:grid-cols-2 lg:grid-cols-3">
              {loading
                ? Array.from({ length: 6 }, (_, index) => <ProductCardSkeleton key={index} />)
                : visible.map((product) => <ProductCard key={product.id} {...product} />)}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
